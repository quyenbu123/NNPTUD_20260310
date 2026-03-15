var express = require('express');
var mongoose = require('mongoose');
var router = express.Router();
let roleModel = require('../schemas/roles');
let userModel = require('../schemas/users');

router.get('/', async function (req, res) {
  try {
    let roles = await roleModel.find({
      isDeleted: false
    });
    res.send(roles);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

router.get('/:id/users', async function (req, res) {
  try {
    let id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).send({ message: 'ID khong hop le' });
    }

    let role = await roleModel.findOne({
      _id: id,
      isDeleted: false
    });

    if (!role) {
      return res.status(404).send({ message: 'Role not found' });
    }

    let users = await userModel.find({
      role: id,
      isDeleted: false
    }).populate('role');

    res.send(users);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

router.get('/:id', async function (req, res) {
  try {
    let id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).send({ message: 'ID khong hop le' });
    }

    let role = await roleModel.findOne({
      _id: id,
      isDeleted: false
    });

    if (!role) {
      return res.status(404).send({ message: 'Role not found' });
    }

    res.send(role);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

router.post('/', async function (req, res) {
  try {
    if (Array.isArray(req.body)) {
      if (req.body.length === 0) {
        return res.status(400).send({ message: 'Danh sach role khong duoc rong' });
      }

      let roles = req.body.map(function (item) {
        return {
          name: item.name,
          description: item.description
        };
      });

      let createdRoles = await roleModel.insertMany(roles, {
        runValidators: true
      });
      return res.status(201).send(createdRoles);
    }

    let newRole = new roleModel({
      name: req.body.name,
      description: req.body.description
    });

    await newRole.save();
    res.status(201).send(newRole);
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

router.put('/:id', async function (req, res) {
  try {
    let id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).send({ message: 'ID khong hop le' });
    }

    let updatedRole = await roleModel.findOneAndUpdate(
      {
        _id: id,
        isDeleted: false
      },
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedRole) {
      return res.status(404).send({ message: 'Role not found' });
    }

    res.send(updatedRole);
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

router.delete('/:id', async function (req, res) {
  try {
    let id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).send({ message: 'ID khong hop le' });
    }

    let deletedRole = await roleModel.findOneAndUpdate(
      {
        _id: id,
        isDeleted: false
      },
      {
        isDeleted: true
      },
      {
        new: true
      }
    );

    if (!deletedRole) {
      return res.status(404).send({ message: 'Role not found' });
    }

    res.send({ message: 'Role deleted softly', data: deletedRole });
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

module.exports = router;
