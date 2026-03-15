var express = require('express');
var mongoose = require('mongoose');
var router = express.Router();
let userModel = require('../schemas/users');

router.get('/', async function (req, res) {
  try {
    let users = await userModel.find({
      isDeleted: false
    }).populate('role');
    res.send(users);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

router.post('/', async function (req, res) {
  try {
    let newUser = new userModel({
      username: req.body.username,
      password: req.body.password,
      email: req.body.email,
      fullName: req.body.fullName,
      avatarUrl: req.body.avatarUrl,
      status: req.body.status,
      role: req.body.role,
      loginCount: req.body.loginCount
    });

    await newUser.save();
    let savedUser = await userModel.findById(newUser._id).populate('role');
    res.status(201).send(savedUser);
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

    let updatedUser = await userModel.findOneAndUpdate(
      {
        _id: id,
        isDeleted: false
      },
      req.body,
      {
        new: true,
        runValidators: true
      }
    ).populate('role');

    if (!updatedUser) {
      return res.status(404).send({ message: 'User not found' });
    }

    res.send(updatedUser);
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

    let deletedUser = await userModel.findOneAndUpdate(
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

    if (!deletedUser) {
      return res.status(404).send({ message: 'User not found' });
    }

    res.send({ message: 'User deleted softly', data: deletedUser });
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

router.post('/enable', async function (req, res) {
  try {
    let user = await userModel.findOneAndUpdate(
      {
        email: req.body.email,
        username: req.body.username,
        isDeleted: false
      },
      {
        status: true
      },
      {
        new: true
      }
    ).populate('role');

    if (!user) {
      return res.status(404).send({ message: 'Thong tin user khong dung' });
    }

    res.send(user);
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

router.post('/disable', async function (req, res) {
  try {
    let user = await userModel.findOneAndUpdate(
      {
        email: req.body.email,
        username: req.body.username,
        isDeleted: false
      },
      {
        status: false
      },
      {
        new: true
      }
    ).populate('role');

    if (!user) {
      return res.status(404).send({ message: 'Thong tin user khong dung' });
    }

    res.send(user);
  } catch (error) {
    res.status(400).send({ message: error.message });
  }
});

router.get('/:id', async function (req, res) {
  try {
    let id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).send({ message: 'ID khong hop le' });
    }

    let user = await userModel.findOne({
      _id: id,
      isDeleted: false
    }).populate('role');

    if (!user) {
      return res.status(404).send({ message: 'User not found' });
    }

    res.send(user);
  } catch (error) {
    res.status(500).send({ message: error.message });
  }
});

module.exports = router;
