const mongoose = require('mongoose');

const exhibitionSchema = mongoose.Schema({
    name: String,
    description: String,
    start: {
        date: String,
        time: String
    },
    end: {
        date: String,
        time: String
    },
    venue: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'venues'
    },
    organizer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'organizers'
    },
    status: String
});

module.exports = mongoose.model('exhibitions', exhibitionSchema);