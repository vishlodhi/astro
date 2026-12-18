import mongoose from 'mongoose';

const planetSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    sign: { type: String, default: 'Unknown' },
    normDegree: { type: Number, default: null },
    nakshatra: { type: String, default: '-' },
    house: { type: Number, default: null },
    isRetro: { type: Boolean, default: false },
  },
  { _id: false }
);

const reportSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    fullName: { type: String, required: true, trim: true },
    dateOfBirth: { type: String, required: true },
    timeOfBirth: { type: String, required: true },
    placeOfBirth: { type: String, required: true, trim: true },
    locationDetails: {
      resolvedPlace: String,
      latitude: Number,
      longitude: Number,
      timezone: Number,
    },
    summary: {
      ascendant: { type: String, default: 'Unknown' },
      sunSign: { type: String, default: 'Unknown' },
      moonSign: { type: String, default: 'Unknown' },
      moonNakshatra: { type: String, default: 'Unknown' },
    },
    planets: { type: [planetSchema], default: [] },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Report = mongoose.model('Report', reportSchema);
export default Report;
