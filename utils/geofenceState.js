const userGeofenceState = new Map();

const isInsideGeofence = (
    distance,
    radius
) => {

    return distance <= radius;

};


const markUserInside = (
    userId,
    storeId,
    inside
) => {

    const key =
        `${userId}_${storeId}`;

    const previousState =
        userGeofenceState.get(key) || false;


    userGeofenceState.set(
        key,
        inside
    );


    return previousState;
};


const markUserOutside = (
    userId,
    storeId
) => {

    const key =
        `${userId}_${storeId}`;

    userGeofenceState.set(
        key,
        false
    );

};


module.exports = {

    isInsideGeofence,

    markUserInside,

    markUserOutside

};