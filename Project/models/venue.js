const mongoose = require('mongoose');

const venueSchema = mongoose.Schema({
    name: String,
    address: String,
    postalCode: String,
    capacity: Number,
    facilities: String
});

module.exports = mongoose.model('venues', venueSchema);