import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Subscription = sequelize.define('Subscription', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
    unique: true,
    references: {
      model: 'users',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  stripe_subscription_id: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true
  },
  stripe_price_id: {
    type: DataTypes.STRING,
    allowNull: true
  },
  tier: {
    type: DataTypes.ENUM('free', 'starter', 'pro', 'business', 'enterprise'),
    defaultValue: 'free',
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('active', 'cancelled', 'past_due', 'unpaid', 'trialing', 'incomplete'),
    defaultValue: 'active',
    allowNull: false
  },
  current_period_start: {
    type: DataTypes.DATE,
    allowNull: true
  },
  current_period_end: {
    type: DataTypes.DATE,
    allowNull: true
  },
  cancel_at_period_end: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'subscriptions',
  timestamps: true,
  underscored: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      fields: ['user_id']
    },
    {
      fields: ['stripe_subscription_id']
    }
  ]
});

export default Subscription;
