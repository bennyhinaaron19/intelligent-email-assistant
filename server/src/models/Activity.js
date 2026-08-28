const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    action: {
      type: String,
      required: true,
      enum: [
        'EMAIL_READ',
        'EMAIL_SENT',
        'EMAIL_REPLIED',
        'EMAIL_ARCHIVED',
        'EMAIL_DELETED',
        'EMAIL_STARRED',
        'EMAIL_UNSTARRED',
        'EMAIL_UNREAD',
        'AI_SUMMARY',
        'AI_REPLY'
      ],
      index: true
    },
    emailId: {
      type: String,
      default: ''
    },
    description: {
      type: String,
      required: true
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true
    }
  },
  {
    timestamps: false
  }
);

module.exports = mongoose.model('Activity', activitySchema);
