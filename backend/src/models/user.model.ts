import { Schema, model, Model } from 'mongoose';

type TRefreshToken = {
  token: string;
}

interface IUser {
  name: string;
  email: string;
  password: string;
  tokens: TRefreshToken[];
}

const refreshTokenSchema = new Schema<TRefreshToken>({
  token: {
    type: String,
    required: true,
  },
}, { _id: false });

const userSchema = new Schema<IUser>({
  name: {
    type: String,
    required: true,
    default: 'Ё-мое',
    minLength: 2,
    maxLength: 30,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
    select: false,
  },
  tokens: {
    type: [refreshTokenSchema],
    default: [],
    select: false,
  },
}, { timestamps: true });

userSchema.index({ email: 1 }, { unique: true });

const userModel: Model<IUser> = model<IUser>('user', userSchema);

export default userModel;
