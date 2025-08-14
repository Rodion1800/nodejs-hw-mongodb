import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    minlength: 3,
    maxlength: 30,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, 
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
  },
}, { timestamps: true }); 

export const User = mongoose.model('User', userSchema);
