export interface Product {
  ID: string;
  Name: string;
  Price: number;
  Images: string[];
  Category: string;
  Description: string;
  Clicks: number;
}

export interface Settings {
  upiId: string;
  qrLink: string;
  whatsapp: string;
}

export interface ImageUpload {
  file: File | null;
  preview: string;
  base64: string;
}
