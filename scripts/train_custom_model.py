"""
Custom AI Model Training Script for Radiology Scans
This script demonstrates how to train a custom model for your radiology management system.
"""

import torch
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader
from torchvision import models, transforms
from PIL import Image
import pandas as pd
import os
from tqdm import tqdm

# Configuration
CONFIG = {
    'image_size': 224,
    'batch_size': 32,
    'num_epochs': 50,
    'learning_rate': 0.001,
    'num_classes': 2,  # Normal vs Abnormal (adjust as needed)
    'device': 'cuda' if torch.cuda.is_available() else 'cpu'
}

class RadiologyScanDataset(Dataset):
    """Custom dataset for radiology scans"""
    
    def __init__(self, csv_file, img_dir, transform=None):
        """
        Args:
            csv_file (string): Path to csv with annotations
            img_dir (string): Directory with all images
            transform (callable, optional): Optional transform
        """
        self.data_frame = pd.read_csv(csv_file)
        self.img_dir = img_dir
        self.transform = transform
        
    def __len__(self):
        return len(self.data_frame)
    
    def __getitem__(self, idx):
        img_name = os.path.join(self.img_dir, self.data_frame.iloc[idx, 0])
        image = Image.open(img_name).convert('RGB')
        label = self.data_frame.iloc[idx, 1]
        
        if self.transform:
            image = self.transform(image)
            
        return image, label

def get_transforms():
    """Define image transformations"""
    train_transform = transforms.Compose([
        transforms.Resize((CONFIG['image_size'], CONFIG['image_size'])),
        transforms.RandomHorizontalFlip(),
        transforms.RandomRotation(10),
        transforms.ColorJitter(brightness=0.2, contrast=0.2),
        transforms.ToTensor(),
        transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
    ])
    
    val_transform = transforms.Compose([
        transforms.Resize((CONFIG['image_size'], CONFIG['image_size'])),
        transforms.ToTensor(),
        transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
    ])
    
    return train_transform, val_transform

def build_model(num_classes, pretrained=True):
    """
    Build model using pre-trained ResNet50
    Can also use RadImageNet weights for better medical image performance
    """
    # Option 1: ImageNet pretrained
    model = models.resnet50(pretrained=pretrained)
    
    # Option 2: Use RadImageNet weights (download separately)
    # model = models.resnet50(pretrained=False)
    # weights = torch.load('radimage_resnet50.pth')
    # model.load_state_dict(weights)
    
    # Replace final layer
    num_features = model.fc.in_features
    model.fc = nn.Sequential(
        nn.Dropout(0.5),
        nn.Linear(num_features, num_classes)
    )
    
    return model

def train_model(model, train_loader, val_loader, criterion, optimizer, num_epochs):
    """Training loop"""
    device = CONFIG['device']
    model = model.to(device)
    
    best_acc = 0.0
    
    for epoch in range(num_epochs):
        print(f'\nEpoch {epoch+1}/{num_epochs}')
        print('-' * 60)
        
        # Training phase
        model.train()
        running_loss = 0.0
        running_corrects = 0
        
        for inputs, labels in tqdm(train_loader, desc='Training'):
            inputs = inputs.to(device)
            labels = labels.to(device)
            
            # Zero gradients
            optimizer.zero_grad()
            
            # Forward pass
            outputs = model(inputs)
            _, preds = torch.max(outputs, 1)
            loss = criterion(outputs, labels)
            
            # Backward pass
            loss.backward()
            optimizer.step()
            
            # Statistics
            running_loss += loss.item() * inputs.size(0)
            running_corrects += torch.sum(preds == labels.data)
        
        epoch_loss = running_loss / len(train_loader.dataset)
        epoch_acc = running_corrects.double() / len(train_loader.dataset)
        
        print(f'Train Loss: {epoch_loss:.4f} Acc: {epoch_acc:.4f}')
        
        # Validation phase
        model.eval()
        val_loss = 0.0
        val_corrects = 0
        
        with torch.no_grad():
            for inputs, labels in tqdm(val_loader, desc='Validation'):
                inputs = inputs.to(device)
                labels = labels.to(device)
                
                outputs = model(inputs)
                _, preds = torch.max(outputs, 1)
                loss = criterion(outputs, labels)
                
                val_loss += loss.item() * inputs.size(0)
                val_corrects += torch.sum(preds == labels.data)
        
        val_epoch_loss = val_loss / len(val_loader.dataset)
        val_epoch_acc = val_corrects.double() / len(val_loader.dataset)
        
        print(f'Val Loss: {val_epoch_loss:.4f} Acc: {val_epoch_acc:.4f}')
        
        # Save best model
        if val_epoch_acc > best_acc:
            best_acc = val_epoch_acc
            torch.save(model.state_dict(), 'best_model.pth')
            print(f'✅ Saved best model with accuracy: {best_acc:.4f}')
    
    return model

def main():
    """Main training function"""
    print("🚀 Starting Custom AI Model Training")
    print(f"Device: {CONFIG['device']}")
    
    # Prepare data
    train_transform, val_transform = get_transforms()
    
    # Create datasets
    # CSV format: filename, label (0=normal, 1=abnormal)
    train_dataset = RadiologyScanDataset(
        csv_file='data/train.csv',
        img_dir='data/train_images',
        transform=train_transform
    )
    
    val_dataset = RadiologyScanDataset(
        csv_file='data/val.csv',
        img_dir='data/val_images',
        transform=val_transform
    )
    
    # Create data loaders
    train_loader = DataLoader(
        train_dataset,
        batch_size=CONFIG['batch_size'],
        shuffle=True,
        num_workers=4
    )
    
    val_loader = DataLoader(
        val_dataset,
        batch_size=CONFIG['batch_size'],
        shuffle=False,
        num_workers=4
    )
    
    print(f"\n📊 Dataset Statistics:")
    print(f"Training samples: {len(train_dataset)}")
    print(f"Validation samples: {len(val_dataset)}")
    
    # Build model
    model = build_model(CONFIG['num_classes'])
    print(f"\n🏗️ Model built: ResNet50")
    
    # Loss and optimizer
    criterion = nn.CrossEntropyLoss()
    optimizer = torch.optim.Adam(model.parameters(), lr=CONFIG['learning_rate'])
    
    # Learning rate scheduler
    scheduler = torch.optim.lr_scheduler.ReduceLROnPlateau(
        optimizer, mode='max', patience=5, verbose=True
    )
    
    # Train model
    print("\n🎓 Starting training...")
    trained_model = train_model(
        model, train_loader, val_loader,
        criterion, optimizer, CONFIG['num_epochs']
    )
    
    print("\n✅ Training complete!")
    print("💾 Best model saved as 'best_model.pth'")

if __name__ == '__main__':
    main()

"""
USAGE:

1. Prepare your dataset:
   data/
     train.csv       # filename,label
     val.csv
     train_images/   # Your scan images
     val_images/

2. Install dependencies:
   pip install torch torchvision pandas pillow tqdm

3. Run training:
   python train_custom_model.py

4. Export for production use (see export_model.py)

5. Deploy as API (see server.py in AI_IMPLEMENTATION.md)
"""
