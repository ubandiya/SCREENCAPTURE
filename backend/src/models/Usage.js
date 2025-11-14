import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Usage = sequelize.define('Usage', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  api_key_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'api_keys',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  endpoint: {
    type: DataTypes.STRING,
    allowNull: false
  },
  method: {
    type: DataTypes.STRING,
    allowNull: false
  },
  status_code: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  credits_used: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
    allowNull: false
  },
  url_captured: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  response_time_ms: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  error_message: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'usage',
  timestamps: true,
  underscored: true,
  createdAt: 'created_at',
  updatedAt: false,
  indexes: [
    {
      fields: ['user_id', 'created_at']
    },
    {
      fields: ['api_key_id']
    },
    {
      fields: ['created_at']
    }
  ]
});

export default Usage;
