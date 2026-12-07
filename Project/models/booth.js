const mongoose = require('mongoose');

const boothSchema = mongoose.Schema({
    boothNumber: String,
    size: String,
    price: Number,
    status: String,
    exhibition: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'exhibitions'
    }
});

module.exports = mongoose.model('booths', boothSchema);