
//import the installed module of express
const express = require("express");
// import mongoose module
const mongoose = require("mongoose");
const server = express();
// Declare server port
const port = 3000;

// Trigger connection to mongoDB thru mongoose
//mongoose.connect("mongodb://localhost:27017/");
mongoose.connect("mongodb+srv://admin:admin123@sd2-magro.c2mcooq.mongodb.net/inventory-management?appName=SD2-MAGRO");

let db = mongoose.connection;

// Check if connection has error
db.on("error", () => console.error.bind(console, "Cannot connect to MongoDB."));

// Check if connection is okay
db.once("open", () => console.log("MongoDB Atlas Connection Succcess!"));

//Schema -> blueprint
//Schema -> blueprint for inventory items

const inventorySchema = new mongoose.Schema({
    name: String,
    description: String,
    quantity: {
        type: Number,
        default: 0
    },
    price: {
        type: Number,
        default: 0
    },
    isActive: {
        type: Boolean,
        default: true
    },
    dateAdded: {
        type: Date,
        default: Date.now
    },
    dateUpdated: Date,
    status: {
        type: String,
        default: "in-stock"
    }
});

//Model
const Inventory = mongoose.model("Inventory", inventorySchema);

// Middewares
server.use(express.json());
server.use(express.urlencoded({extended: true}));

// Get all inventory items
server.get("/inventory", (req, res) => {
    Inventory.find().then((items) => {
        res.status(200).send({
            code: 200,
            message: "Inventory retrieved",
            data: items
        });
    }).catch((err) => {
        res.status(500).send({ code: 500, message: "Error fetching inventory." });
    });
});

server.get("/home", (req, res) => {
    res.send("Hello from the home endpoint!");
});

server.get("/error", (req, res) => {
    res.status(404).send({
        code: 404,
        message: "Sorry the page cannot be found."
    })
});

server.post("/inventory/add", (req, res) => {
    // Validate required fields
    if(!req.body.name || !req.body.description){
        res.status(400).send({
            code: 400,
            message: "Missing required fields: name and description are mandatory"
        });
        return;
    }

    Inventory.findOne({name: req.body.name}).then((result) => {
        if(result && result.name === req.body.name){
            res.send("Duplicate found. This item cannot be added!");
        }else{
            let newItem = new Inventory({
                name: req.body.name,
                description: req.body.description,
                quantity: req.body.quantity || 0,
                price: req.body.price || 0,
                isActive: req.body.isActive !== undefined ? req.body.isActive : true,
                dateAdded: req.body.dateAdded || new Date(),
                dateUpdated: req.body.dateUpdated || new Date(),
                status: req.body.status || "in-stock"
            });

            newItem.save().then((savedItem, saveErr) => {
                if(saveErr){
                    res.send("There is an error saving the item.");
                }else{
                    res.status(201).send({
                        code: 201,
                        message: "Item is now added!",
                        data: savedItem
                    });
                }
            })
        }
    })
});

server.post("/inventory/add-pending", (req, res) => {

    Inventory.findOne({name: req.body.name}).then((result) => {
        if(result && result.name === req.body.name){
            res.send("Duplicate found. This item cannot be added!");
        }else{
            let newItem = new Inventory({
                name: req.body.name,
                description: req.body.description,
                quantity: req.body.quantity,
                price: req.body.price,
                isActive: false,
                dateAdded: req.body.dateAdded,
                dateUpdated: req.body.dateUpdated,
                status: "pending"
            });

            newItem.save().then((savedItem, saveErr) => {
                if(saveErr){
                    res.send("There is an error saving the item.");
                }else{
                    res.status(201).send({
                        code: 201,
                        message: "Pending item is now added!",
                        data: savedItem
                    });
                }
            })
        }
    })
});

server.post("/inventory/edit/:itemId", (req, res) => {

    Inventory.findOne({_id: req.params.itemId}).then((result) => {
        if(result != null){
            result.name = req.body.name;
            result.description = req.body.description;
            result.quantity = req.body.quantity;
            result.price = req.body.price;
            result.isActive = req.body.isActive;
            result.dateAdded = req.body.dateAdded;
            result.dateUpdated = req.body.dateUpdated;
            result.status = req.body.status;

            result.save().then((savedItem, saveErr) => {
                if(saveErr){
                    res.send("There is an error updating the item.");
                }else{
                    res.status(200).send({
                        code: 200,
                        message: "Item is now updated!",
                        data: savedItem
                    });
                }
            })
        }else{
            res.send("Item not found.");
        }
    })
});
// Add stock to an item
server.post("/inventory/:itemid/add-stock", (req, res) => {
    const amount = Number(req.body.amount) || 0;

    Inventory.findOne({_id: req.params.itemid}).then((result) => {
        if(result != null){
            result.quantity = (result.quantity || 0) + amount;
            result.isActive = true;
            result.status = "in-stock";
            result.dateUpdated = new Date();

            result.save().then((savedItem, saveErr) => {
                if(saveErr){
                    res.send("There is an error updating the item.");
                }else{
                    res.status(200).send({
                        code: 200,
                        message: "Stock updated.",
                        data: savedItem
                    });
                }
            })
        }else{
            res.send("Item not found.");
        }
    }).catch((err) => {
        res.status(500).send({ code: 500, message: "Error updating stock." });
    });
});

server.post("/inventory/:itemid/mark-out-of-stock", (req, res) => {

    Inventory.findOne({_id: req.params.itemid}).then((result) => {
        if(result != null){
            result.quantity = 0;
            result.status = "out-of-stock";
            result.isActive = false;
            result.dateUpdated = new Date();

            result.save().then((savedItem, saveErr) => {
                if(saveErr){
                    res.send("There is an error updating the item.");
                }else{
                    res.status(200).send({
                        code: 200,
                        message: "Item is now marked out-of-stock!",
                        data: savedItem
                    });
                }
            })
        }else{
            res.send("Item not found.");
        }
    })
});

// Get all items in inventory
server.get("/inventory/all-items", (req, res) => {
    Inventory.find().then((items) => {
        if(items != null && items.length > 0){
            res.status(200).send({
                code: 200,
                message: "All inventory items retrieved",
                data: items
            });
        }else{
            res.status(200).send({
                code: 200,
                message: "No items found in inventory",
                data: []
            });
        }
    }).catch((err) => {
        res.status(500).send({
            code: 500,
            message: "Error fetching inventory items."
        });
    })
});

// Delete an item from inventory
server.delete("/inventory/item-delete/:itemId", (req, res) => {
    Inventory.deleteOne({_id: req.params.itemId}).then((result) => {
        if(result.deletedCount > 0){
            res.status(200).send({
                code: 200,
                message: "Item has been deleted successfully!",
                data: result
            });
        }else{
            res.send("Item not found.");
        }
    }).catch((err) => {
        res.status(500).send({
            code: 500,
            message: "Error deleting inventory item."
        });
    })
});

server.listen(port, () => console.log(`Server is now running at port ${port}.`));