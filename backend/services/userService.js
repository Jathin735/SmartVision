const User = require('../models/User');

class UserService {
  async createUser(name, embedding) {
    const user = new User({ name, embedding });
    await user.save();
    return user;
  }

  async findUserByName(name) {
    return User.findOne({ name });
  }

  async getAllUsers() {
    return User.find({});
  }

  async getAllUsersWithEmbeddings() {
    return User.find({}, 'name embedding createdAt');
  }

  async deleteUser(name) {
    return User.deleteOne({ name });
  }

  async clearAllUsers() {
    return User.deleteMany({});
  }
}

module.exports = new UserService();
