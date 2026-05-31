// migrations/XXXXXXXXXXXXXX-create-khqr-payments.js
'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('KhqrPayments', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM('pending', 'paid', 'expired', 'failed'),
        allowNull: false,
        defaultValue: 'pending',
      },
      currency: {
        type: Sequelize.STRING(3),
        allowNull: false,
        defaultValue: 'USD',
      },
      payment_method: {
        type: Sequelize.ENUM('khqr', 'credit_card'),
        allowNull: false,
        defaultValue: 'khqr',
      },
      transaction_id: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      paid_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      qr_code: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      qr_md5: {
        type: Sequelize.STRING(32),
        allowNull: true,
        unique: true,
      },
      qr_expiration: {
        type: Sequelize.BIGINT,
        allowNull: true,
      },
      bakongHash: {
        type: Sequelize.STRING(255),
        allowNull: true,
        unique: true,
      },
      fromAccountId: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },
      toAccountId: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      paid: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    await queryInterface.addIndex('KhqrPayments', ['userId'],     { name: 'idx_khqr_userid' });
    await queryInterface.addIndex('KhqrPayments', ['qr_md5'],     { name: 'idx_khqr_md5' });
    await queryInterface.addIndex('KhqrPayments', ['status'],     { name: 'idx_khqr_status' });
    await queryInterface.addIndex('KhqrPayments', ['bakongHash'], { name: 'idx_khqr_bakonghash' });
  },

  async down(queryInterface) {
    await queryInterface.removeIndex('KhqrPayments', 'idx_khqr_userid');
    await queryInterface.removeIndex('KhqrPayments', 'idx_khqr_md5');
    await queryInterface.removeIndex('KhqrPayments', 'idx_khqrStatus');
    await queryInterface.removeIndex('KhqrPayments', 'idx_khqr_bakonghash');
    await queryInterface.dropTable('KhqrPayments');
  },
};