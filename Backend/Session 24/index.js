// import the installed module of express
const express = require('express');
// import mongoose module
const mongoose = require('mongoose');

// provide name for the server
const server = express();
// Declare server port
const port = process.env.PORT || 3000;

// Trigger connection to mongoDB thru mongoose
// mongoose.connect('mongodb://localhost:27017/inventory_db');
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/inventory_db');

let db = mongoose.connection;

// Check if connection has error
db.on('error', () => console.error.bind(console, 'Cannot connect to MongoDB.'));

// Check if connection is okay
db.once('open', () => console.log('MongoDB Connection Success!'));

// Schema -> blueprint
const inventorySchema = new mongoose.Schema({
	name: String,
	description: String,
	category: String,
	sku: {
		type: String,
		unique: true
	},
	quantity: {
		type: Number,
		default: 0
	},
	price: Number,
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
		default: 'available'
	}
});

// Model
const Inventory = mongoose.model('Inventory', inventorySchema);

// Middlewares
server.use(express.json());
server.use(express.urlencoded({ extended: true }));

server.get('/home', (req, res) => {
	res.send('Hello from the inventory home endpoint!');
});

server.get('/error', (req, res) => {
	res.status(404).send({
		code: 404,
		message: 'Sorry the page cannot be found.'
	});
});

server.get('/inventory', (req, res) => {
	Inventory.find({}).then((items) => {
		res.status(200).send({
			code: 200,
			message: 'Inventory list retrieved successfully.',
			data: items
		});
	});
});

server.post('/inventory/add', (req, res) => {
	Inventory.findOne({ sku: req.body.sku }).then((result) => {
		if (result && result.sku === req.body.sku) {
			res.send('Duplicate SKU found. This item cannot be added!');
		} else {
			let newItem = new Inventory({
				name: req.body.name,
				description: req.body.description,
				category: req.body.category,
				sku: req.body.sku,
				quantity: req.body.quantity,
				price: req.body.price,
				isActive: req.body.isActive,
				dateAdded: req.body.dateAdded,
				dateUpdated: req.body.dateUpdated,
				status: req.body.status
			});

			newItem.save().then((savedItem, saveErr) => {
				if (saveErr) {
					res.send('There is an error saving the inventory item.');
				} else {
					res.status(201).send({
						code: 201,
						message: 'Inventory item is now added!',
						data: savedItem
					});
				}
			});
		}
	});
});

server.post('/inventory/edit/:itemId', (req, res) => {
	Inventory.findOne({ _id: req.params.itemId }).then((result) => {
		if (result != null) {
			result.name = req.body.name;
			result.description = req.body.description;
			result.category = req.body.category;
			result.sku = req.body.sku;
			result.quantity = req.body.quantity;
			result.price = req.body.price;
			result.isActive = req.body.isActive;
			result.dateUpdated = new Date();
			result.status = req.body.status;

			result.save().then((savedItem, saveErr) => {
				if (saveErr) {
					res.send('There is an error updating the inventory item.');
				} else {
					res.status(200).send({
						code: 200,
						message: 'Inventory item is now updated!',
						data: savedItem
					});
				}
			});
		} else {
			res.send('Inventory item not found.');
		}
	});
});

server.post('/inventory/:itemId/mark-out-of-stock', (req, res) => {
	Inventory.findOne({ _id: req.params.itemId }).then((result) => {
		if (result != null) {
			result.quantity = 0;
			result.isActive = false;
			result.status = 'out-of-stock';
			result.dateUpdated = new Date();

			result.save().then((savedItem, saveErr) => {
				if (saveErr) {
					res.send('There is an error updating the inventory item.');
				} else {
					res.status(200).send({
						code: 200,
						message: 'Inventory item is now marked out of stock!',
						data: savedItem
					});
				}
			});
		} else {
			res.send('Inventory item not found.');
		}
	});
});

server.delete('/inventory/delete/:itemId', (req, res) => {
	Inventory.findByIdAndDelete(req.params.itemId).then((result) => {
		if (result) {
			res.status(200).send({
				code: 200,
				message: 'Inventory item deleted successfully.'
			});
		} else {
			res.send('Inventory item not found.');
		}
	});
});

server.listen(port, () => console.log(`Server is now running at port ${port}.`));
