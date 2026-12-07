const express = require('express');
const router = express.Router();
const db = require('./services/dbservice.js');

// Feature 1: Browse exhibitions

router.get('/api/exhibitions', function (req, res) {
    db.getAllExhibitions()
    .then(function (response) {
        res.status(200).json(response);
    })
    .catch(function (error) {
        res.status(500).json({ "message": error.message });
    });
});


// Feature 2: Search exhibitions

router.post('/api/exhibitions/search', function (req, res) {
    let criteria = req.body;

    db.searchExhibitions(criteria)
    .then(function (response) {
        res.status(200).json(response);
    })
    .catch(function (error) {
        res.status(500).json({ "message": error.message });
    });
});


// Feature 3: View exhibition details

router.get('/api/exhibitions/:id', function (req, res) {
    let id = req.params.id;

    db.getExhibitionById(id)
    .then(function (response) {
        if (!response) {
            res.status(404).json({ "message": "Exhibition not found" });
        }
        else {
            res.status(200).json(response);
        }
    })
    .catch(function (error) {
        res.status(500).json({ "message": error.message });
    });
});


// Feature 4: Browse and search booths

router.get('/api/booths/exhibition/:id', function (req, res) {
    let exhibitionId = req.params.id;

    db.getBoothsByExhibition(exhibitionId)
    .then(function (response) {
        res.status(200).json(response);
    })
    .catch(function (error) {
        res.status(500).json({ "message": error.message });
    });
});

router.get('/api/booths/:id', function (req, res) {
    let id = req.params.id;

    db.getBoothById(id)
    .then(function (response) {
        if (!response) {
            res.status(404).json({ "message": "Booth not found" });
        }
        else {
            res.status(200).json(response);
        }
    })
    .catch(function (error) {
        res.status(500).json({ "message": error.message });
    });
});

router.post('/api/booths/search', function (req, res) {
    let data = req.body;
    let conditions = {};

    if (data.exhibitionId) {
        conditions.exhibition = data.exhibitionId;
    }

    if (data.size) {
        conditions.size = data.size;
    }

    if (data.price) {
        conditions.price = data.price;
    }

    if (data.status) {
        conditions.status = data.status;
    }

    db.searchBooths(conditions)
    .then(function (response) {
        res.status(200).json(response);
    })
    .catch(function (error) {
        res.status(500).json({ "message": error.message });
    });
});


// Feature 5: Reserve a booth

router.post('/api/reservations', function (req, res) {
    let data = req.body;

    db.reserveBooth(
        data.exhibitorName,
        data.exhibitorEmail,
        data.exhibitorCompany,
        data.boothId
    )
    .then(function (response) {
        if (response.error) {
            res.status(400).json({ "message": response.error });
        }
        else {
            res.status(201).json(response.reservation);
        }
    })
    .catch(function (error) {
        res.status(500).json({ "message": error.message });
    });
});


// Feature 6: Manage reservations

router.get('/api/reservations/exhibitor/:name', function (req, res) {
    let name = req.params.name;

    db.getReservationsByExhibitorName(name)
    .then(function (response) {
        res.status(200).json(response);
    })
    .catch(function (error) {
        res.status(500).json({ "message": error.message });
    });
});

router.delete('/api/reservations/:id', function (req, res) {
    let id = req.params.id;

    db.cancelReservation(id)
    .then(function (response) {
        if (response.error) {
            res.status(404).json({ "message": response.error });
        }
        else {
            res.status(200).json({ "message": response.message });
        }
    })
    .catch(function (error) {
        res.status(500).json({ "message": error.message });
    });
});

// Feature 7: Organizer management


// Review reservations for an exhibition
router.get('/api/reservations/exhibition/:id', function (req, res) {
    let exhibitionId = req.params.id;

    db.getReservationsByExhibition(exhibitionId)
    .then(function (response) {
        res.status(200).json(response);
    })
    .catch(function (error) {
        res.status(500).json({ "message": error.message });
    });
});


// Manage exhibitions
router.post('/api/exhibitions', function (req, res) {
    let data = req.body;

    db.addExhibition(
        data.name,
        data.description,
        data.startDate,
        data.startTime,
        data.endDate,
        data.endTime,
        data.venueId,
        data.organizerId
    )
    .then(function (response) {
        if (response.error) {
            res.status(400).json({ "message": response.error });
        }
        else {
            res.status(201).json({ "message": response.message });
        }
    })
    .catch(function (error) {
        res.status(500).json({ "message": error.message });
    });
});

router.put('/api/exhibitions/:id', function (req, res) {
    let id = req.params.id;
    let data = req.body;

    let updates = {
        name: data.name,
        description: data.description,
        start: {
            date: data.startDate,
            time: data.startTime
        },
        end: {
            date: data.endDate,
            time: data.endTime
        },
        venue: data.venueId,
        status: data.status
    };

    db.updateExhibitionById(id, updates)
    .then(function (response) {
        if (response.error) {
            res.status(404).json({ "message": response.error });
        }
        else {
            res.status(200).json({ "message": response.message });
        }
    })
    .catch(function (error) {
        res.status(500).json({ "message": error.message });
    });
});

router.delete('/api/exhibitions/:id', function (req, res) {
    let id = req.params.id;

    db.deleteExhibitionById(id)
    .then(function (response) {
        if (response.error) {
            res.status(400).json({ "message": response.error });
        }
        else {
            res.status(200).json({ "message": response.message });
        }
    })
    .catch(function (error) {
        res.status(500).json({ "message": error.message });
    });
});


// Manage venues
router.get('/api/venues', function (req, res) {
    db.getAllVenues()
    .then(function (response) {
        res.status(200).json(response);
    })
    .catch(function (error) {
        res.status(500).json({ "message": error.message });
    });
});

router.get('/api/venues/:id', function (req, res) {
    let id = req.params.id;

    db.getVenueById(id)
    .then(function (response) {
        if (!response) {
            res.status(404).json({ "message": "Venue not found" });
        }
        else {
            res.status(200).json(response);
        }
    })
    .catch(function (error) {
        res.status(500).json({ "message": error.message });
    });
});

router.post('/api/venues', function (req, res) {
    let data = req.body;

    db.addVenue(
        data.name,
        data.address,
        data.postalCode,
        data.capacity,
        data.facilities
    )
    .then(function (response) {
        res.status(201).json({ "message": response.message });
    })
    .catch(function (error) {
        res.status(500).json({ "message": error.message });
    });
});

router.put('/api/venues/:id', function (req, res) {
    let id = req.params.id;
    let data = req.body;

    let updates = {
        name: data.name,
        address: data.address,
        postalCode: data.postalCode,
        capacity: data.capacity,
        facilities: data.facilities
    };

    db.updateVenueById(id, updates)
    .then(function (response) {
        if (response.error) {
            res.status(404).json({ "message": response.error });
        }
        else {
            res.status(200).json({ "message": response.message });
        }
    })
    .catch(function (error) {
        res.status(500).json({ "message": error.message });
    });
});

router.delete('/api/venues/:id', function (req, res) {
    let id = req.params.id;

    db.deleteVenueById(id)
    .then(function (response) {
        if (response.error) {
            res.status(400).json({ "message": response.error });
        }
        else {
            res.status(200).json({ "message": response.message });
        }
    })
    .catch(function (error) {
        res.status(500).json({ "message": error.message });
    });
});


// Manage booths
router.post('/api/booths', function (req, res) {
    let data = req.body;

    db.addBooth(
        data.boothNumber,
        data.size,
        data.price,
        data.exhibitionId
    )
    .then(function (response) {
        if (response.error) {
            res.status(404).json({ "message": response.error });
        }
        else {
            res.status(201).json({ "message": response.message });
        }
    })
    .catch(function (error) {
        res.status(500).json({ "message": error.message });
    });
});

router.put('/api/booths/:id', function (req, res) {
    let id = req.params.id;
    let data = req.body;

    let updates = {
        boothNumber: data.boothNumber,
        size: data.size,
        price: data.price
    };

    db.updateBoothById(id, updates)
    .then(function (response) {
        if (response.error) {
            res.status(404).json({ "message": response.error });
        }
        else {
            res.status(200).json({ "message": response.message });
        }
    })
    .catch(function (error) {
        res.status(500).json({ "message": error.message });
    });
});

router.delete('/api/booths/:id', function (req, res) {
    let id = req.params.id;

    db.deleteBoothById(id)
    .then(function (response) {
        if (response.error) {
            res.status(400).json({ "message": response.error });
        }
        else {
            res.status(200).json({ "message": response.message });
        }
    })
    .catch(function (error) {
        res.status(500).json({ "message": error.message });
    });
});

module.exports = router;