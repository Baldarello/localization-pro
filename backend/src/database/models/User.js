var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var User_exports = {};
__export(User_exports, {
  default: () => User_default
});
module.exports = __toCommonJS(User_exports);
var import_sequelize = require("sequelize");
var import_Sequelize = __toESM(require("../Sequelize.js"));
var import_bcrypt = __toESM(require("bcrypt"));
class User extends import_sequelize.Model {
  // Instance method to validate password
  async validPassword(password) {
    if (!this.password) return false;
    return import_bcrypt.default.compare(password, this.password);
  }
}
User.init({
  id: {
    type: import_sequelize.DataTypes.STRING,
    primaryKey: true
  },
  // Audit: data di registrazione (timestamps resta false: niente updatedAt non richiesto).
  createdAt: {
    type: import_sequelize.DataTypes.DATE,
    allowNull: false,
    defaultValue: import_sequelize.DataTypes.NOW
  },
  googleId: {
    type: import_sequelize.DataTypes.STRING,
    unique: true,
    allowNull: true
  },
  name: {
    type: import_sequelize.DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: import_sequelize.DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  avatarInitials: {
    type: import_sequelize.DataTypes.STRING
  },
  password: {
    type: import_sequelize.DataTypes.STRING,
    allowNull: true
    // Allow null for users who sign up via OAuth
  },
  settings: {
    type: import_sequelize.DataTypes.JSON,
    defaultValue: { commitNotifications: true, mentionNotifications: true }
  },
  resetPasswordToken: {
    type: import_sequelize.DataTypes.STRING,
    allowNull: true,
    unique: true
  },
  resetPasswordExpires: {
    type: import_sequelize.DataTypes.DATE,
    allowNull: true
  },
  // Verifica email: di default non verificato; gli account pre-esistenti vengono marcati verificati dalla migrazione.
  emailVerified: {
    type: import_sequelize.DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  emailVerificationToken: {
    type: import_sequelize.DataTypes.STRING,
    allowNull: true,
    unique: true
  },
  emailVerificationExpires: {
    type: import_sequelize.DataTypes.DATE,
    allowNull: true
  },
  // 2FA TOTP: il secret non deve mai lasciare il server (parseUser lo rimuove).
  twoFactorSecret: {
    type: import_sequelize.DataTypes.STRING,
    allowNull: true
  },
  twoFactorEnabled: {
    type: import_sequelize.DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  // Recovery codes monouso salvati come array JSON di hash sha256.
  recoveryCodes: {
    type: import_sequelize.DataTypes.TEXT,
    allowNull: true
  },
  // Referral: codice personale da mettere nei link di registrazione (/register?ref=<code> o /contribute/<id>?ref=<code>)
  referralCode: {
    type: import_sequelize.DataTypes.STRING,
    allowNull: true,
    unique: true
  },
  referredBy: {
    type: import_sequelize.DataTypes.STRING,
    allowNull: true
  },
  referredAt: {
    type: import_sequelize.DataTypes.DATE,
    allowNull: true
  }
}, {
  sequelize: import_Sequelize.default,
  modelName: "User",
  timestamps: false,
  hooks: {
    beforeCreate: async (user) => {
      if (user.password) {
        const salt = await import_bcrypt.default.genSalt(10);
        user.password = await import_bcrypt.default.hash(user.password, salt);
      }
    },
    beforeUpdate: async (user) => {
      if (user.changed("password") && user.password) {
        const salt = await import_bcrypt.default.genSalt(10);
        user.password = await import_bcrypt.default.hash(user.password, salt);
      }
    }
  }
});
var User_default = User;
