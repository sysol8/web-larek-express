import { Schema, model } from 'mongoose';
import { removeImageByPublicUrl } from '../utils/files';

type TImage = {
  fileName: string;
  originalName: string;
}

type TPrice = number | null;

interface IProduct {
  title: string;
  image: TImage;
  category: string;
  description: string;
  price: TPrice;
}

const imageSchema = new Schema(
  {
    fileName: { type: String, required: [true, 'Поле "image.fileName" должно быть заполнено'], trim: true },
    originalName: { type: String, required: [true, 'Поле "image.originalName" должно быть заполнено'], trim: true },
  },
  { _id: false },
);

const productSchema = new Schema(
  {
    title: {
      type: String,
      unique: true,
      required: [true, 'Поле "title" должно быть заполнено'],
      minlength: [2, 'Минимальная длина поля "title" - 2'],
      maxlength: [30, 'Максимальная длина поля "title" - 30'],
      trim: true,
    },
    image: {
      type: imageSchema,
      required: [true, 'Поле "image" должно быть заполнено'],
    },
    category: {
      type: String,
      required: [true, 'Поле "category" должно быть заполнено'],
      trim: true,
    },
    description: {
      type: String,
      required: false,
      trim: true,
    },
    price: {
      type: Number,
      default: null,
      required: false,
    },
  },
  { timestamps: true },
);

productSchema.index({ title: 1 }, { unique: true });
productSchema.post('findOneAndDelete', async (doc) => {
  if (!doc) return;
  const { image } = doc;
  if (typeof image === 'string' && image.startsWith('/images/')) {
    await removeImageByPublicUrl(image);
  }
});

const productModel = model<IProduct>('product', productSchema);

export default productModel;
