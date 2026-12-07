const mongoose = require('mongoose');

const reservationSchema = mongoose.Schema({
    exhibitorName: String,
    exhibitorEmail: String,
    exhibitorCompany: String,
    reservationDate: String,
    status: String,
    booth: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'booths'
    },
    exhibition: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'exhibitions'
    }
});

module.exports = mongoose.model('reservations', reservationSchema);