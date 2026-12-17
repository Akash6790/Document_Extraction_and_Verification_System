

# 1. INSTALL LIBRARIES
!pip install -q transformers datasets sentencepiece
!pip install -q sconf donut-python
!pip install -q pytorch-lightning==2.0.7
!pip install -q timm==0.5.4
!pip install -q nltk

# 2. IMPORT LIBRARIES
import os
import sys
import math
import random
import datetime
import re

import numpy as np
import torch
import pytorch_lightning as pl

from pathlib import Path
from google.colab import drive

from sconf import Config
from donut import DonutDataset, DonutModel

from nltk import edit_distance

from torch.nn.utils.rnn import pad_sequence
from torch.utils.data import DataLoader
from torch.optim.lr_scheduler import LambdaLR

from pytorch_lightning.callbacks import (
    LearningRateMonitor,
    ModelCheckpoint
)

from pytorch_lightning.loggers import TensorBoardLogger
from pytorch_lightning.utilities import rank_zero_only


# 3. MOUNT GOOGLE DRIVE
drive.mount('/content/gdrive')

BASE_PATH = "/content/gdrive/MyDrive"

DATASET_PATH = os.path.join(
    BASE_PATH, "preparedFinetuneData"
)

RESULT_PATH = os.path.join(
    BASE_PATH, "donut_results"
)

CONFIG_PATH = os.path.join(
    BASE_PATH, "train_cord_finetune.yaml"
)

PRETRAINED_MODEL = (
    "naver-clova-ix/donut-base-finetuned-cord-v2"
)

# 4. CHECK GPU AND DATASET
if not torch.cuda.is_available():
    raise RuntimeError("Please enable GPU in Colab.")

print("GPU:", torch.cuda.get_device_name(0))

for split in ["train", "validation"]:
    metadata = os.path.join(
        DATASET_PATH, split, "metadata.jsonl"
    )

    if not os.path.exists(metadata):
        raise FileNotFoundError(
            f"Missing dataset metadata: {metadata}"
        )

print("Dataset paths verified!")


# 5. CONFIGURATION
config_text = """
seed: 42

dataset_name_or_paths:
  - /content/gdrive/MyDrive/preparedFinetuneData

task_start_tokens:
  - "<s_aadhaar>"

sort_json_key: true

pretrained_model_name_or_path: "naver-clova-ix/donut-base-finetuned-cord-v2"

input_size: [1280, 960]
max_length: 512
align_long_axis: false

train_batch_sizes: [1]
val_batch_sizes: [1]

max_epochs: 10
max_steps: 110

num_workers: 2
num_nodes: 1

lr: 0.00003
warmup_steps: 0

gradient_clip_val: 1.0

check_val_every_n_epoch: 1
val_check_interval: 1.0

result_path: "/content/gdrive/MyDrive/donut_results"

verbose: true
"""

with open(CONFIG_PATH, "w") as f:
    f.write(config_text)

config = Config(CONFIG_PATH)

config.exp_name = "aadhaar_finetuning"

config.exp_version = datetime.datetime.now().strftime(
    "%Y%m%d_%H%M%S"
)

OUTPUT_DIR = (
    Path(config.result_path)
    / config.exp_name
    / config.exp_version
)

OUTPUT_DIR.mkdir(
    parents=True,
    exist_ok=True
)

with open(OUTPUT_DIR / "config.yaml", "w") as f:
    f.write(config.dumps(
        modified_color=None,
        quote_str=True
    ))


# 6. SET RANDOM SEED
pl.seed_everything(
    config.seed,
    workers=True
)


# 7. DONUT MODEL LIGHTNING MODULE
class DonutModelPLModule(pl.LightningModule):

    def __init__(self, config):

        super().__init__()

        self.config = config

        self.model = DonutModel.from_pretrained(
            config.pretrained_model_name_or_path,
            input_size=config.input_size,
            max_length=config.max_length,
            align_long_axis=config.align_long_axis,
            ignore_mismatched_sizes=True
        )

        self.validation_step_outputs = []

    def training_step(self, batch, batch_idx):

        image_tensors = torch.cat(
            [item[0] for item in batch]
        )

        decoder_input_ids = torch.cat(
            [item[1][:, :-1] for item in batch]
        )

        decoder_labels = torch.cat(
            [item[2][:, 1:] for item in batch]
        )

        loss = self.model(
            image_tensors,
            decoder_input_ids,
            decoder_labels
        )[0]

        self.log(
            "train_loss",
            loss,
            prog_bar=True,
            sync_dist=True
        )

        return loss

    def on_validation_epoch_start(self):

        self.validation_step_outputs = []

    def validation_step(
        self,
        batch,
        batch_idx
    ):

        image_tensors, decoder_input_ids, prompt_end_idxs, answers = batch

        decoder_prompts = pad_sequence(
            [
                input_id[:end_idx + 1]
                for input_id, end_idx in zip(
                    decoder_input_ids,
                    prompt_end_idxs
                )
            ],
            batch_first=True
        )

        predictions = self.model.inference(
            image_tensors=image_tensors,
            prompt_tensors=decoder_prompts,
            return_json=False,
            return_attentions=False
        )["predictions"]

        scores = []

        for pred, answer in zip(
            predictions, answers
        ):

            pred = re.sub(
                r"(?:(?<=>) | (?=</s_))",
                "",
                pred
            )

            answer = re.sub(
                r"<.*?>",
                "",
                answer,
                count=1
            )

            answer = answer.replace(
                self.model.decoder.tokenizer.eos_token,
                ""
            )

            score = edit_distance(
                pred, answer
            ) / max(
                len(pred), len(answer), 1
            )

            scores.append(score)

        self.validation_step_outputs.extend(scores)

        return scores

    def on_validation_epoch_end(self):

        val_metric = (
            float(np.mean(self.validation_step_outputs))
            if self.validation_step_outputs
            else 0.0
        )

        self.log(
            "val_metric",
            val_metric,
            prog_bar=True,
            sync_dist=True
        )

        self.validation_step_outputs.clear()

    def configure_optimizers(self):

        optimizer = torch.optim.Adam(
            self.parameters(),
            lr=self.config.lr
        )

        def lr_lambda(current_step):

            if current_step < self.config.warmup_steps:

                return current_step / max(
                    1, self.config.warmup_steps
                )

            progress = (
                current_step - self.config.warmup_steps
            ) / max(
                1,
                self.config.max_steps
                - self.config.warmup_steps
            )

            return max(
                0.0,
                0.5 * (
                    1.0 + math.cos(math.pi * progress)
                )
            )

        scheduler = LambdaLR(
            optimizer,
            lr_lambda
        )

        return {
            "optimizer": optimizer,
            "lr_scheduler": {
                "scheduler": scheduler,
                "interval": "step"
            }
        }

    @rank_zero_only
    def on_save_checkpoint(self, checkpoint):

        save_path = OUTPUT_DIR / "saved_model"

        save_path.mkdir(
            parents=True,
            exist_ok=True
        )

        self.model.save_pretrained(save_path)

        self.model.decoder.tokenizer.save_pretrained(
            save_path
        )


# 8. DONUT DATA MODULE
class DonutDataPLModule(pl.LightningDataModule):

    def __init__(self, config):

        super().__init__()

        self.config = config

        self.train_datasets = []
        self.val_datasets = []

        self.generator = torch.Generator()

        self.generator.manual_seed(
            config.seed
        )

    def train_dataloader(self):

        return [
            DataLoader(
                dataset,
                batch_size=batch_size,
                shuffle=True,
                num_workers=self.config.num_workers,
                pin_memory=True,
                generator=self.generator
            )
            for dataset, batch_size in zip(
                self.train_datasets,
                self.config.train_batch_sizes
            )
        ]

    def val_dataloader(self):

        return [
            DataLoader(
                dataset,
                batch_size=batch_size,
                shuffle=False,
                num_workers=0,
                pin_memory=True
            )
            for dataset, batch_size in zip(
                self.val_datasets,
                self.config.val_batch_sizes
            )
        ]


# 9. INITIALIZE MODEL
print("\nLoading pretrained Donut model...")

model_module = DonutModelPLModule(config)

# Add Aadhaar task token
model_module.model.decoder.add_special_tokens(
    config.task_start_tokens
)

print("Donut model loaded successfully!")


# 10. LOAD TRAINING AND VALIDATION DATA
data_module = DonutDataPLModule(config)

for split in ["train", "validation"]:

    print(f"\nLoading {split} dataset...")

    dataset = DonutDataset(
        dataset_name_or_path=DATASET_PATH,
        donut_model=model_module.model,
        max_length=config.max_length,
        split=split,
        task_start_token=config.task_start_tokens[0],
        prompt_end_token=config.task_start_tokens[0],
        sort_json_key=config.sort_json_key
    )

    if len(dataset) == 0:
        raise ValueError(
            f"{split} dataset is empty!"
        )

    if split == "train":
        data_module.train_datasets.append(dataset)
    else:
        data_module.val_datasets.append(dataset)

    print(
        split,
        "samples:",
        len(dataset)
    )


# 11. CALLBACKS
lr_callback = LearningRateMonitor(
    logging_interval="step"
)

checkpoint_callback = ModelCheckpoint(
    monitor="val_metric",
    dirpath=str(OUTPUT_DIR),
    filename="best-donut-model",
    save_top_k=1,
    save_last=True,
    mode="min"
)

logger = TensorBoardLogger(
    save_dir=config.result_path,
    name=config.exp_name,
    version=config.exp_version,
    default_hp_metric=False
)


# 12. PYTORCH LIGHTNING TRAINER
trainer = pl.Trainer(

    accelerator="gpu",

    devices=1,

    num_nodes=config.num_nodes,

    max_epochs=config.max_epochs,

    max_steps=config.max_steps,

    val_check_interval=config.val_check_interval,

    check_val_every_n_epoch=config.check_val_every_n_epoch,

    gradient_clip_val=config.gradient_clip_val,

    precision="16-mixed",

    num_sanity_val_steps=0,

    logger=logger,

    callbacks=[
        lr_callback,
        checkpoint_callback
    ],

    log_every_n_steps=1
)


# 13. START TRAINING
print("\n===================================")
print("STARTING AADHAAR DONUT FINE-TUNING")
print("===================================\n")

trainer.fit(
    model_module,
    datamodule=data_module
)


# 14. SAVE FINAL CHECKPOINT
FINAL_CHECKPOINT = (
    OUTPUT_DIR / "model_checkpoint.ckpt"
)

trainer.save_checkpoint(
    str(FINAL_CHECKPOINT)
)


# 15. SAVE FINAL DONUT MODEL
FINAL_MODEL_DIR = (
    OUTPUT_DIR / "final_model"
)

FINAL_MODEL_DIR.mkdir(
    parents=True,
    exist_ok=True
)

model_module.model.save_pretrained(
    FINAL_MODEL_DIR
)

model_module.model.decoder.tokenizer.save_pretrained(
    FINAL_MODEL_DIR
)


# 16. DISPLAY RESULTS
print("\n===================================")
print("TRAINING COMPLETED SUCCESSFULLY!")
print("===================================")

print("\nFinal model:", FINAL_MODEL_DIR)

print("\nCheckpoint:", FINAL_CHECKPOINT)

print("\nSaved files:")

for file in os.listdir(FINAL_MODEL_DIR):
    print(file)

print("\nYour Aadhaar Donut model is ready!")
