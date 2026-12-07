const mongoose = require('mongoose');

const organizer = require('../models/organizer.js');
const venue = require('../models/venue.js');
const exhibition = require('../models/exhibition.js');
const booth = require('../models/booth.js');
const reservation = require('../models/reservation.js');

let db = {
    async connect() {
        try {
            await mongoose.connect(
                'mongodb://127.0.0.1:27017/expoReserveDB'
            );
            return 'Connected to Mongo DB';
        }
        catch (e) {
            console.log(e.message);
            throw new Error('Error connecting to Mongo DB');
        }
    },


    // Feature 1: Browse exhibitions

    async getAllExhibitions() {
        try {
            let results = await exhibition.find()
                .populate('venue', ['name', 'address', 'postalCode']);

            return results;
        }
        catch (e) {
            console.log(e.message);
            throw new Error('Error retrieving exhibitions');
        }
    },


    // Feature 2: Search exhibitions

    async searchExhibitions(criteria) {
        try {
            let conditions = {};

            if (criteria.name) {
                conditions.name = new RegExp(criteria.name, 'i');
            }

            if (criteria.date) {
                conditions['start.date'] = criteria.date;
            }

            if (criteria.venueId) {
                conditions.venue = criteria.venueId;
            }

            let results = await exhibition.find(conditions)
                .populate('venue', ['name', 'address', 'postalCode']);

            return results;
        }
        catch (e) {
            console.log(e.message);
            throw new Error('Error searching exhibitions');
        }
    },


    // Feature 3: View exhibition details

    async getExhibitionById(id) {
        try {
            let result = await exhibition.findById(id)
                .populate('venue', ['name', 'address', 'postalCode']);

            return result;
        }
        catch (e) {
            console.log(e.message);
            throw new Error('Error retrieving exhibition');
        }
    },


    // Feature 4: Browse and search booths

    async getBoothsByExhibition(exhibitionId) {
        try {
            let results = await booth.find({
                exhibition: exhibitionId
            });

            return results;
        }
        catch (e) {
            console.log(e.message);
            throw new Error('Error retrieving booths');
        }
    },

    async getBoothById(id) {
        try {
            let result = await booth.findById(id);
            return result;
        }
        catch (e) {
            console.log(e.message);
            throw new Error('Error retrieving booth');
        }
    },

    async searchBooths(conditions) {
        try {
            let results = await booth.find(conditions);
            return results;
        }
        catch (e) {
            console.log(e.message);
            throw new Error('Error searching booths');
        }
    },


    // Feature 5: Reserve a booth

    async reserveBooth(exhibitorName, exhibitorEmail, exhibitorCompany, boothId) {
        try {
            let selectedBooth = await booth.findById(boothId);

            if (!selectedBooth) {
                return { error: 'Booth not found' };
            }

            if (selectedBooth.status !== 'available') {
                return { error: 'Booth is not available' };
            }

            let result = await reservation.create({
                exhibitorName: exhibitorName,
                exhibitorEmail: exhibitorEmail,
                exhibitorCompany: exhibitorCompany,
                reservationDate: new Date().toISOString(),
                status: 'confirmed',
                booth: boothId,
                exhibition: selectedBooth.exhibition
            });

            await booth.findByIdAndUpdate(boothId, {
                status: 'reserved'
            });

            return { reservation: result };
        }
        catch (e) {
            console.log(e.message);
            throw new Error('Error reserving booth');
        }
    },

    // Feature 6: Manage reservations

    async getReservationsByExhibitorName(name) {
        try {
            let results = await reservation.find({
                exhibitorName: name
            })
            .populate('booth', ['boothNumber', 'size', 'price'])
            .populate('exhibition', ['name', 'start', 'end']);

            return results;
        }
        catch (e) {
            console.log(e.message);
            throw new Error('Error retrieving reservations');
        }
    },

    async cancelReservation(id) {
        try {
            let selectedReservation = await reservation.findById(id);

            if (!selectedReservation) {
                return { error: 'Reservation not found' };
            }

            if (selectedReservation.status === 'cancelled') {
                return { error: 'Reservation is already cancelled' };
            }

            await reservation.findByIdAndUpdate(id, {
                status: 'cancelled'
            });

            await booth.findByIdAndUpdate(selectedReservation.booth, {
                status: 'available'
            });

            return { message: 'Reservation cancelled successfully' };
        }
        catch (e) {
            console.log(e.message);
            throw new Error('Error cancelling reservation');
        }
    },


    // Feature 7: Organizer management

    // Review reservations for an exhibition
    async getReservationsByExhibition(exhibitionId) {
        try {
            let results = await reservation.find({
                exhibition: exhibitionId
            })
            .populate('booth', ['boothNumber', 'size', 'price'])
            .populate('exhibition', ['name', 'start', 'end']);

            return results;
        }
        catch (e) {
            console.log(e.message);
            throw new Error('Error retrieving exhibition reservations');
        }
    },


    // Manage exhibitions
    async addExhibition(name, description, startDate, startTime,
        endDate, endTime, venueId, organizerId) {
        try {
            let selectedVenue = await venue.findById(venueId);

            if (!selectedVenue) {
                return { error: 'Venue not found' };
            }

            let selectedOrganizer = await organizer.findById(organizerId);

            if (!selectedOrganizer) {
                return { error: 'Organizer not found' };
            }

            await exhibition.create({
                name: name,
                description: description,
                start: {
                    date: startDate,
                    time: startTime
                },
                end: {
                    date: endDate,
                    time: endTime
                },
                venue: venueId,
                organizer: organizerId,
                status: 'open'
            });

            return { message: `Exhibition ${name} has been added` };
        }
        catch (e) {
            console.log(e.message);
            throw new Error('Error adding exhibition');
        }
    },

    async updateExhibitionById(id, updates) {
        try {
            let result = await exhibition.findByIdAndUpdate(id, updates);

            if (!result) {
                return { error: 'Unable to find exhibition to update' };
            }

            return { message: 'Exhibition updated successfully' };
        }
        catch (e) {
            console.log(e.message);
            throw new Error('Error updating exhibition');
        }
    },

    async deleteExhibitionById(id) {
        try {
            let selectedExhibition = await exhibition.findById(id);

            if (!selectedExhibition) {
                return { error: 'Exhibition not found' };
            }

            let linkedReservations = await reservation.find({
                exhibition: id
            });

            if (linkedReservations.length > 0) {
                return {
                    error: 'Cannot delete an exhibition that has reservations'
                };
            }

            let relatedBooths = await booth.find({
                exhibition: id
            });

            for (let i = 0; i < relatedBooths.length; i++) {
                await booth.findByIdAndDelete(relatedBooths[i]._id);
            }

            await exhibition.findByIdAndDelete(id);

            return { message: 'Exhibition deleted successfully' };
        }
        catch (e) {
            console.log(e.message);
            throw new Error('Error deleting exhibition');
        }
    },


    // Manage venues
    async getAllVenues() {
        try {
            let results = await venue.find();
            return results;
        }
        catch (e) {
            console.log(e.message);
            throw new Error('Error retrieving venues');
        }
    },

    async getVenueById(id) {
        try {
            let result = await venue.findById(id);
            return result;
        }
        catch (e) {
            console.log(e.message);
            throw new Error('Error retrieving venue');
        }
    },

    async addVenue(name, address, postalCode, capacity, facilities) {
        try {
            await venue.create({
                name: name,
                address: address,
                postalCode: postalCode,
                capacity: capacity,
                facilities: facilities
            });

            return { message: `Venue ${name} has been added` };
        }
        catch (e) {
            console.log(e.message);
            throw new Error('Error adding venue');
        }
    },

    async updateVenueById(id, updates) {
        try {
            let result = await venue.findByIdAndUpdate(id, updates);

            if (!result) {
                return { error: 'Unable to find venue to update' };
            }

            return { message: 'Venue updated successfully' };
        }
        catch (e) {
            console.log(e.message);
            throw new Error('Error updating venue');
        }
    },

    async deleteVenueById(id) {
        try {
            let linkedExhibition = await exhibition.findOne({
                venue: id
            });

            if (linkedExhibition) {
                return {
                    error: 'Cannot delete this venue because an exhibition uses it'
                };
            }

            let result = await venue.findByIdAndDelete(id);

            if (!result) {
                return { error: 'Venue not found' };
            }

            return { message: `Venue ${result.name} has been deleted` };
        }
        catch (e) {
            console.log(e.message);
            throw new Error('Error deleting venue');
        }
    },


    // Manage booths
    async addBooth(boothNumber, size, price, exhibitionId) {
        try {
            let selectedExhibition = await exhibition.findById(exhibitionId);

            if (!selectedExhibition) {
                return { error: 'Exhibition not found' };
            }

            await booth.create({
                boothNumber: boothNumber,
                size: size,
                price: price,
                status: 'available',
                exhibition: exhibitionId
            });

            return { message: `Booth ${boothNumber} has been added` };
        }
        catch (e) {
            console.log(e.message);
            throw new Error('Error adding booth');
        }
    },

    async updateBoothById(id, updates) {
        try {
            let result = await booth.findByIdAndUpdate(id, updates);

            if (!result) {
                return { error: 'Unable to find booth to update' };
            }

            return { message: 'Booth updated successfully' };
        }
        catch (e) {
            console.log(e.message);
            throw new Error('Error updating booth');
        }
    },

    async deleteBoothById(id) {
        try {
            let linkedReservation = await reservation.findOne({
                booth: id
            });

            if (linkedReservation) {
                return {
                    error: 'Cannot delete this booth because a reservation refers to it'
                };
            }

            let result = await booth.findByIdAndDelete(id);

            if (!result) {
                return { error: 'Booth not found' };
            }

            return { message: `Booth ${result.boothNumber} has been deleted` };
        }
        catch (e) {
            console.log(e.message);
            throw new Error('Error deleting booth');
        }
    }
};

module.exports = db;