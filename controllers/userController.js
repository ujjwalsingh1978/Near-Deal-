const getProfile = async(req, res)=>{
    try{
        res.status(200).json({message:'Profile fertched successfully',
            user:{
                id: req.user._id,
                name: req.user.name,
                email:req.user.email,
                phone: req.user.phone

            }
        });

    }catch(error){
        console.log(error);
        res.status(500).json({message: 'Server error'})
    }
}

const updateLocation = async (req, res) => {
    try {
        const { latitude, longitude } = req.body;

        // Check if coordinates are provided
        if (latitude === undefined || longitude === undefined) {
            return res.status(400).json({
                message: 'Latitude and longitude are required'
            });
        }

        const lat = Number(latitude);
        const lng = Number(longitude);

        // Check valid numbers
        if (Number.isNaN(lat) || Number.isNaN(lng)) {
            return res.status(400).json({
                message: 'Latitude and longitude must be numbers'
            });
        }

        // Validate latitude
        if (lat < -90 || lat > 90) {
            return res.status(400).json({
                message: 'Invalid latitude'
            });
        }

        // Validate longitude
        if (lng < -180 || lng > 180) {
            return res.status(400).json({
                message: 'Invalid longitude'
            });
        }

        // Update login user's current location in mongodb
        req.user.location = {
            type: 'Point',
            coordinates: [lng, lat],
            updatedAt: new Date()
        };

        await req.user.save();

        res.status(200).json({
            message: 'Location updated successfully',
            location: req.user.location
        });

    } catch (error) {
        console.error('Update location error:', error);

        res.status(500).json({
            message: 'Server error'
        });
    }
};

module.exports = {
    getProfile,
    updateLocation
};