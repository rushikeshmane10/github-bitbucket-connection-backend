//models/role.js
module.exports = (sequelize , DataTypes) => {
    const organization = sequelize.define('organization', {
        id: {
            type: DataTypes.INTEGER(11),
            allowNull: false,
            primaryKey: true,
            autoIncrement: true
        },
        venue_name: {
            type: DataTypes.STRING
        },
        hash_tag: {
            type: DataTypes.STRING
        },
        tag_contact_name: {
            type: DataTypes.STRING
        },
        tag_contact_email: {
            type: DataTypes.STRING
        },
        tag_contact_phone_number: {
            type: DataTypes.STRING
        },
        outlet_type_id: {
            type: DataTypes.INTEGER(11)
        },
        outlet_category_id: {
            type: DataTypes.INTEGER(11)
        },
        latitude: {
            type: DataTypes.FLOAT
        },
        longitude: {
            type: DataTypes.FLOAT
        },
        address: {
            type: DataTypes.STRING
        },
        area_id: {
            type: DataTypes.INTEGER
        },
        city_id: {
            type: DataTypes.INTEGER
        },
        state_id:{
            type: DataTypes.INTEGER
        },
        pincode:{
            type: DataTypes.STRING
        },
        country_id:{
            type: DataTypes.INTEGER
        },
        subscription_start_date: {
            type: DataTypes.DATE
        },
        subscription_expiry_date: {
            type: DataTypes.DATE
        },
        logo: {
            type: DataTypes.STRING
        },
        status: {
            type: DataTypes.INTEGER,
            defaultValue: 1,
        },
        is_deleted: {
            type: DataTypes.INTEGER,
            defaultValue: 0,
        },
        campaign_fees: {
            type: DataTypes.DOUBLE,
            defaultValue: 0
        },
        social_media_integration: {
            type: DataTypes.BOOLEAN,
            defaultValue: 1
        },
        tag_content_integration: {
            type: DataTypes.BOOLEAN,
            defaultValue: 1
        },
        tag_advertisement_integration: {
            type: DataTypes.BOOLEAN,
            defaultValue: 1
        },
        tag_publisher_integration: {
            type: DataTypes.BOOLEAN,
            defaultValue: 1
        },
        tag_music_integration: {
            type: DataTypes.BOOLEAN,
            defaultValue: 1
        },
        avg_footfalls: {
            type: DataTypes.INTEGER(255),
        },
        google_link: {
            type: DataTypes.STRING,
        },
        google_rating: {
            type: DataTypes.DOUBLE,
            defaultValue: 0
        },
        google_outlet_name: {
            type: DataTypes.STRING,
        },
        google_place_id: {
            type: DataTypes.STRING,
            allowNull: true
        },
        qr_link :{
            type: DataTypes.TEXT,
        },
        qr_bit : {
            type: DataTypes.INTEGER,
            defaultValue: '1'
        },
        fl_licences : {
            type: DataTypes.INTEGER,
            defaultValue: 0
        },
        is_lemma_configured : {
            type: DataTypes.INTEGER,
            defaultValue: 0
        },
        is_vast_configured : {
            type: DataTypes.INTEGER,
            defaultValue: 0
        },
        contact_person_name: {
            type: DataTypes.INTEGER,
            defaultValue: null
        },
        
    },{
      timestamps: true,
      underscored: true
    });
    return organization;
}