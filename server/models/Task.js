import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    deadline: { type: Date, required: true },
    status: {
      type: String,
      enum: ["assigned", "submitted", "approved", "rejected", "overdue"],
      default: "assigned"
    },
    proofImage: {
      data: { type: Buffer, select: false },
      contentType: String,
      originalName: String
    },
    submittedAt: { type: Date },
    verifiedAt: { type: Date },
    adminNote: { type: String, trim: true }
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

taskSchema.virtual("proofImageUrl").get(function () {
  return this.proofImage?.contentType ? `/api/tasks/${this._id}/proof` : "";
});

taskSchema.methods.toJSON = function () {
  const task = this.toObject({ virtuals: true });
  if (task.proofImage?.data) delete task.proofImage.data;
  return task;
};

export default mongoose.model("Task", taskSchema);
