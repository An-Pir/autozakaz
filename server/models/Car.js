import mongoose from "mongoose";

const carSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    carClass: {
      type: String,
      enum: ["эконом", "комфорт", "бизнес"],
      required: true,
    },
    bodyType: {
      type: String,
      enum: ["седан", "хэтчбек", "кроссовер", "минивэн"],
      required: true,
    },
    status: {
      type: String,
      enum: ["свободен", "занят"],
      default: "свободен",
    },
  },
  { timestamps: true },
);

export default mongoose.model("Car", carSchema);
