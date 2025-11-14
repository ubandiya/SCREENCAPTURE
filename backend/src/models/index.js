import User from './User.js';
import ApiKey from './ApiKey.js';
import Usage from './Usage.js';
import Subscription from './Subscription.js';

// Define associations
User.hasMany(ApiKey, { foreignKey: 'user_id', as: 'apiKeys' });
ApiKey.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(Usage, { foreignKey: 'user_id', as: 'usage' });
Usage.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

ApiKey.hasMany(Usage, { foreignKey: 'api_key_id', as: 'usage' });
Usage.belongsTo(ApiKey, { foreignKey: 'api_key_id', as: 'apiKey' });

User.hasOne(Subscription, { foreignKey: 'user_id', as: 'subscription' });
Subscription.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

export {
  User,
  ApiKey,
  Usage,
  Subscription
};
