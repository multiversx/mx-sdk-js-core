/*eslint-disable block-scoped-var, id-length, no-control-regex, no-magic-numbers, no-prototype-builtins, no-redeclare, no-shadow, no-var, sort-vars*/
(function(global, factory) { /* global define, require, module */

    /* AMD */ if (typeof define === 'function' && define.amd)
        define(["protobufjs/minimal"], factory);

    /* CommonJS */ else if (typeof require === 'function' && typeof module === 'object' && module && module.exports)
        module.exports = factory(require("protobufjs/minimal"));

})(this, function($protobuf) {
    "use strict";

    // Common aliases
    var $Reader = $protobuf.Reader, $Writer = $protobuf.Writer, $util = $protobuf.util;
    
    // Exported root namespace
    var $root = $protobuf.roots["default"] || ($protobuf.roots["default"] = {});
    
    $root.proto = (function() {
    
        /**
         * Namespace proto.
         * @exports proto
         * @namespace
         */
        var proto = {};
    
        proto.Transaction = (function() {
    
            /**
             * Properties of a Transaction.
             * @memberof proto
             * @interface ITransaction
             * @property {number|Long|null} [Nonce] Transaction Nonce
             * @property {Uint8Array|null} [Value] Transaction Value
             * @property {Uint8Array|null} [RcvAddr] Transaction RcvAddr
             * @property {Uint8Array|null} [RcvUserName] Transaction RcvUserName
             * @property {Uint8Array|null} [SndAddr] Transaction SndAddr
             * @property {Uint8Array|null} [SndUserName] Transaction SndUserName
             * @property {number|Long|null} [GasPrice] Transaction GasPrice
             * @property {number|Long|null} [GasLimit] Transaction GasLimit
             * @property {Uint8Array|null} [Data] Transaction Data
             * @property {Uint8Array|null} [ChainID] Transaction ChainID
             * @property {number|null} [Version] Transaction Version
             * @property {Uint8Array|null} [Signature] Transaction Signature
             * @property {number|null} [Options] Transaction Options
             * @property {Uint8Array|null} [GuardianAddr] Transaction GuardianAddr
             * @property {Uint8Array|null} [GuardianSignature] Transaction GuardianSignature
             * @property {Uint8Array|null} [Relayer] Transaction Relayer
             * @property {Uint8Array|null} [RelayerSignature] Transaction RelayerSignature
             * @property {proto.IAccountAuthentication|null} [Authentication] Transaction Authentication
             */
    
            /**
             * Constructs a new Transaction.
             * @memberof proto
             * @classdesc Represents a Transaction.
             * @implements ITransaction
             * @constructor
             * @param {proto.ITransaction=} [properties] Properties to set
             */
            function Transaction(properties) {
                if (properties)
                    for (var keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            }
    
            /**
             * Transaction Nonce.
             * @member {number|Long} Nonce
             * @memberof proto.Transaction
             * @instance
             */
            Transaction.prototype.Nonce = $util.Long ? $util.Long.fromBits(0,0,true) : 0;
    
            /**
             * Transaction Value.
             * @member {Uint8Array} Value
             * @memberof proto.Transaction
             * @instance
             */
            Transaction.prototype.Value = $util.newBuffer([]);
    
            /**
             * Transaction RcvAddr.
             * @member {Uint8Array} RcvAddr
             * @memberof proto.Transaction
             * @instance
             */
            Transaction.prototype.RcvAddr = $util.newBuffer([]);
    
            /**
             * Transaction RcvUserName.
             * @member {Uint8Array} RcvUserName
             * @memberof proto.Transaction
             * @instance
             */
            Transaction.prototype.RcvUserName = $util.newBuffer([]);
    
            /**
             * Transaction SndAddr.
             * @member {Uint8Array} SndAddr
             * @memberof proto.Transaction
             * @instance
             */
            Transaction.prototype.SndAddr = $util.newBuffer([]);
    
            /**
             * Transaction SndUserName.
             * @member {Uint8Array} SndUserName
             * @memberof proto.Transaction
             * @instance
             */
            Transaction.prototype.SndUserName = $util.newBuffer([]);
    
            /**
             * Transaction GasPrice.
             * @member {number|Long} GasPrice
             * @memberof proto.Transaction
             * @instance
             */
            Transaction.prototype.GasPrice = $util.Long ? $util.Long.fromBits(0,0,true) : 0;
    
            /**
             * Transaction GasLimit.
             * @member {number|Long} GasLimit
             * @memberof proto.Transaction
             * @instance
             */
            Transaction.prototype.GasLimit = $util.Long ? $util.Long.fromBits(0,0,true) : 0;
    
            /**
             * Transaction Data.
             * @member {Uint8Array} Data
             * @memberof proto.Transaction
             * @instance
             */
            Transaction.prototype.Data = $util.newBuffer([]);
    
            /**
             * Transaction ChainID.
             * @member {Uint8Array} ChainID
             * @memberof proto.Transaction
             * @instance
             */
            Transaction.prototype.ChainID = $util.newBuffer([]);
    
            /**
             * Transaction Version.
             * @member {number} Version
             * @memberof proto.Transaction
             * @instance
             */
            Transaction.prototype.Version = 0;
    
            /**
             * Transaction Signature.
             * @member {Uint8Array} Signature
             * @memberof proto.Transaction
             * @instance
             */
            Transaction.prototype.Signature = $util.newBuffer([]);
    
            /**
             * Transaction Options.
             * @member {number} Options
             * @memberof proto.Transaction
             * @instance
             */
            Transaction.prototype.Options = 0;
    
            /**
             * Transaction GuardianAddr.
             * @member {Uint8Array} GuardianAddr
             * @memberof proto.Transaction
             * @instance
             */
            Transaction.prototype.GuardianAddr = $util.newBuffer([]);
    
            /**
             * Transaction GuardianSignature.
             * @member {Uint8Array} GuardianSignature
             * @memberof proto.Transaction
             * @instance
             */
            Transaction.prototype.GuardianSignature = $util.newBuffer([]);
    
            /**
             * Transaction Relayer.
             * @member {Uint8Array} Relayer
             * @memberof proto.Transaction
             * @instance
             */
            Transaction.prototype.Relayer = $util.newBuffer([]);
    
            /**
             * Transaction RelayerSignature.
             * @member {Uint8Array} RelayerSignature
             * @memberof proto.Transaction
             * @instance
             */
            Transaction.prototype.RelayerSignature = $util.newBuffer([]);
    
            /**
             * Transaction Authentication.
             * @member {proto.IAccountAuthentication|null|undefined} Authentication
             * @memberof proto.Transaction
             * @instance
             */
            Transaction.prototype.Authentication = null;
    
            /**
             * Creates a new Transaction instance using the specified properties.
             * @function create
             * @memberof proto.Transaction
             * @static
             * @param {proto.ITransaction=} [properties] Properties to set
             * @returns {proto.Transaction} Transaction instance
             */
            Transaction.create = function create(properties) {
                return new Transaction(properties);
            };
    
            /**
             * Encodes the specified Transaction message. Does not implicitly {@link proto.Transaction.verify|verify} messages.
             * @function encode
             * @memberof proto.Transaction
             * @static
             * @param {proto.ITransaction} message Transaction message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            Transaction.encode = function encode(message, writer, q) {
                if (!writer)
                    writer = $Writer.create();
                if (q === undefined)
                    q = 0;
                if (q > $util.recursionLimit)
                    throw Error("max depth exceeded");
                if (message.Nonce != null && Object.hasOwnProperty.call(message, "Nonce"))
                    writer.uint32(/* id 1, wireType 0 =*/8).uint64(message.Nonce);
                if (message.Value != null && Object.hasOwnProperty.call(message, "Value"))
                    writer.uint32(/* id 2, wireType 2 =*/18).bytes(message.Value);
                if (message.RcvAddr != null && Object.hasOwnProperty.call(message, "RcvAddr"))
                    writer.uint32(/* id 3, wireType 2 =*/26).bytes(message.RcvAddr);
                if (message.RcvUserName != null && Object.hasOwnProperty.call(message, "RcvUserName"))
                    writer.uint32(/* id 4, wireType 2 =*/34).bytes(message.RcvUserName);
                if (message.SndAddr != null && Object.hasOwnProperty.call(message, "SndAddr"))
                    writer.uint32(/* id 5, wireType 2 =*/42).bytes(message.SndAddr);
                if (message.SndUserName != null && Object.hasOwnProperty.call(message, "SndUserName"))
                    writer.uint32(/* id 6, wireType 2 =*/50).bytes(message.SndUserName);
                if (message.GasPrice != null && Object.hasOwnProperty.call(message, "GasPrice"))
                    writer.uint32(/* id 7, wireType 0 =*/56).uint64(message.GasPrice);
                if (message.GasLimit != null && Object.hasOwnProperty.call(message, "GasLimit"))
                    writer.uint32(/* id 8, wireType 0 =*/64).uint64(message.GasLimit);
                if (message.Data != null && Object.hasOwnProperty.call(message, "Data"))
                    writer.uint32(/* id 9, wireType 2 =*/74).bytes(message.Data);
                if (message.ChainID != null && Object.hasOwnProperty.call(message, "ChainID"))
                    writer.uint32(/* id 10, wireType 2 =*/82).bytes(message.ChainID);
                if (message.Version != null && Object.hasOwnProperty.call(message, "Version"))
                    writer.uint32(/* id 11, wireType 0 =*/88).uint32(message.Version);
                if (message.Signature != null && Object.hasOwnProperty.call(message, "Signature"))
                    writer.uint32(/* id 12, wireType 2 =*/98).bytes(message.Signature);
                if (message.Options != null && Object.hasOwnProperty.call(message, "Options"))
                    writer.uint32(/* id 13, wireType 0 =*/104).uint32(message.Options);
                if (message.GuardianAddr != null && Object.hasOwnProperty.call(message, "GuardianAddr"))
                    writer.uint32(/* id 14, wireType 2 =*/114).bytes(message.GuardianAddr);
                if (message.GuardianSignature != null && Object.hasOwnProperty.call(message, "GuardianSignature"))
                    writer.uint32(/* id 15, wireType 2 =*/122).bytes(message.GuardianSignature);
                if (message.Relayer != null && Object.hasOwnProperty.call(message, "Relayer"))
                    writer.uint32(/* id 16, wireType 2 =*/130).bytes(message.Relayer);
                if (message.RelayerSignature != null && Object.hasOwnProperty.call(message, "RelayerSignature"))
                    writer.uint32(/* id 17, wireType 2 =*/138).bytes(message.RelayerSignature);
                if (message.Authentication != null && Object.hasOwnProperty.call(message, "Authentication"))
                    $root.proto.AccountAuthentication.encode(message.Authentication, writer.uint32(/* id 18, wireType 2 =*/146).fork(), q + 1).ldelim();
                return writer;
            };
    
            /**
             * Encodes the specified Transaction message, length delimited. Does not implicitly {@link proto.Transaction.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.Transaction
             * @static
             * @param {proto.ITransaction} message Transaction message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            Transaction.encodeDelimited = function encodeDelimited(message, writer) {
                return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
            };
    
            /**
             * Decodes a Transaction message from the specified reader or buffer.
             * @function decode
             * @memberof proto.Transaction
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.Transaction} Transaction
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            Transaction.decode = function decode(reader, length, error, long) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (long === undefined)
                    long = 0;
                if (long > $Reader.recursionLimit)
                    throw Error("maximum nesting depth exceeded");
                var end, message;
                if (length === undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = new $root.proto.Transaction();
                while (reader.pos < end) {
                    var tag = reader.uint32();
                    if (tag === error)
                        break;
                    switch (tag >>> 3) {
                    case 1: {
                            message.Nonce = reader.uint64();
                            break;
                        }
                    case 2: {
                            message.Value = reader.bytes();
                            break;
                        }
                    case 3: {
                            message.RcvAddr = reader.bytes();
                            break;
                        }
                    case 4: {
                            message.RcvUserName = reader.bytes();
                            break;
                        }
                    case 5: {
                            message.SndAddr = reader.bytes();
                            break;
                        }
                    case 6: {
                            message.SndUserName = reader.bytes();
                            break;
                        }
                    case 7: {
                            message.GasPrice = reader.uint64();
                            break;
                        }
                    case 8: {
                            message.GasLimit = reader.uint64();
                            break;
                        }
                    case 9: {
                            message.Data = reader.bytes();
                            break;
                        }
                    case 10: {
                            message.ChainID = reader.bytes();
                            break;
                        }
                    case 11: {
                            message.Version = reader.uint32();
                            break;
                        }
                    case 12: {
                            message.Signature = reader.bytes();
                            break;
                        }
                    case 13: {
                            message.Options = reader.uint32();
                            break;
                        }
                    case 14: {
                            message.GuardianAddr = reader.bytes();
                            break;
                        }
                    case 15: {
                            message.GuardianSignature = reader.bytes();
                            break;
                        }
                    case 16: {
                            message.Relayer = reader.bytes();
                            break;
                        }
                    case 17: {
                            message.RelayerSignature = reader.bytes();
                            break;
                        }
                    case 18: {
                            message.Authentication = $root.proto.AccountAuthentication.decode(reader, reader.uint32(), undefined, long + 1);
                            break;
                        }
                    default:
                        reader.skipType(tag & 7, long);
                        break;
                    }
                }
                if (length !== undefined) {
                    if (reader.pos !== end)
                        throw RangeError("index out of range");
                    reader.len = length;
                }
                return message;
            };
    
            /**
             * Decodes a Transaction message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.Transaction
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.Transaction} Transaction
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            Transaction.decodeDelimited = function decodeDelimited(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.uint32());
            };
    
            /**
             * Verifies a Transaction message.
             * @function verify
             * @memberof proto.Transaction
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            Transaction.verify = function verify(message, long) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (long === undefined)
                    long = 0;
                if (long > $util.recursionLimit)
                    return "maximum nesting depth exceeded";
                if (message.Nonce != null && Object.hasOwnProperty.call(message, "Nonce"))
                    if (!$util.isInteger(message.Nonce) && !(message.Nonce && $util.isInteger(message.Nonce.low) && $util.isInteger(message.Nonce.high)))
                        return "Nonce: integer|Long expected";
                if (message.Value != null && Object.hasOwnProperty.call(message, "Value"))
                    if (!(message.Value && typeof message.Value.length === "number" || $util.isString(message.Value)))
                        return "Value: buffer expected";
                if (message.RcvAddr != null && Object.hasOwnProperty.call(message, "RcvAddr"))
                    if (!(message.RcvAddr && typeof message.RcvAddr.length === "number" || $util.isString(message.RcvAddr)))
                        return "RcvAddr: buffer expected";
                if (message.RcvUserName != null && Object.hasOwnProperty.call(message, "RcvUserName"))
                    if (!(message.RcvUserName && typeof message.RcvUserName.length === "number" || $util.isString(message.RcvUserName)))
                        return "RcvUserName: buffer expected";
                if (message.SndAddr != null && Object.hasOwnProperty.call(message, "SndAddr"))
                    if (!(message.SndAddr && typeof message.SndAddr.length === "number" || $util.isString(message.SndAddr)))
                        return "SndAddr: buffer expected";
                if (message.SndUserName != null && Object.hasOwnProperty.call(message, "SndUserName"))
                    if (!(message.SndUserName && typeof message.SndUserName.length === "number" || $util.isString(message.SndUserName)))
                        return "SndUserName: buffer expected";
                if (message.GasPrice != null && Object.hasOwnProperty.call(message, "GasPrice"))
                    if (!$util.isInteger(message.GasPrice) && !(message.GasPrice && $util.isInteger(message.GasPrice.low) && $util.isInteger(message.GasPrice.high)))
                        return "GasPrice: integer|Long expected";
                if (message.GasLimit != null && Object.hasOwnProperty.call(message, "GasLimit"))
                    if (!$util.isInteger(message.GasLimit) && !(message.GasLimit && $util.isInteger(message.GasLimit.low) && $util.isInteger(message.GasLimit.high)))
                        return "GasLimit: integer|Long expected";
                if (message.Data != null && Object.hasOwnProperty.call(message, "Data"))
                    if (!(message.Data && typeof message.Data.length === "number" || $util.isString(message.Data)))
                        return "Data: buffer expected";
                if (message.ChainID != null && Object.hasOwnProperty.call(message, "ChainID"))
                    if (!(message.ChainID && typeof message.ChainID.length === "number" || $util.isString(message.ChainID)))
                        return "ChainID: buffer expected";
                if (message.Version != null && Object.hasOwnProperty.call(message, "Version"))
                    if (!$util.isInteger(message.Version))
                        return "Version: integer expected";
                if (message.Signature != null && Object.hasOwnProperty.call(message, "Signature"))
                    if (!(message.Signature && typeof message.Signature.length === "number" || $util.isString(message.Signature)))
                        return "Signature: buffer expected";
                if (message.Options != null && Object.hasOwnProperty.call(message, "Options"))
                    if (!$util.isInteger(message.Options))
                        return "Options: integer expected";
                if (message.GuardianAddr != null && Object.hasOwnProperty.call(message, "GuardianAddr"))
                    if (!(message.GuardianAddr && typeof message.GuardianAddr.length === "number" || $util.isString(message.GuardianAddr)))
                        return "GuardianAddr: buffer expected";
                if (message.GuardianSignature != null && Object.hasOwnProperty.call(message, "GuardianSignature"))
                    if (!(message.GuardianSignature && typeof message.GuardianSignature.length === "number" || $util.isString(message.GuardianSignature)))
                        return "GuardianSignature: buffer expected";
                if (message.Relayer != null && Object.hasOwnProperty.call(message, "Relayer"))
                    if (!(message.Relayer && typeof message.Relayer.length === "number" || $util.isString(message.Relayer)))
                        return "Relayer: buffer expected";
                if (message.RelayerSignature != null && Object.hasOwnProperty.call(message, "RelayerSignature"))
                    if (!(message.RelayerSignature && typeof message.RelayerSignature.length === "number" || $util.isString(message.RelayerSignature)))
                        return "RelayerSignature: buffer expected";
                if (message.Authentication != null && Object.hasOwnProperty.call(message, "Authentication")) {
                    var error = $root.proto.AccountAuthentication.verify(message.Authentication, long + 1);
                    if (error)
                        return "Authentication." + error;
                }
                return null;
            };
    
            /**
             * Creates a Transaction message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.Transaction
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.Transaction} Transaction
             */
            Transaction.fromObject = function fromObject(object, long) {
                if (object instanceof $root.proto.Transaction)
                    return object;
                if (!$util.isObject(object))
                    throw TypeError(".proto.Transaction: object expected");
                if (long === undefined)
                    long = 0;
                if (long > $util.recursionLimit)
                    throw Error("maximum nesting depth exceeded");
                var message = new $root.proto.Transaction();
                if (object.Nonce != null)
                    if ($util.Long)
                        message.Nonce = $util.Long.fromValue(object.Nonce, true);
                    else if (typeof object.Nonce === "string")
                        message.Nonce = parseInt(object.Nonce, 10);
                    else if (typeof object.Nonce === "number")
                        message.Nonce = object.Nonce;
                    else if (typeof object.Nonce === "object")
                        message.Nonce = new $util.LongBits(object.Nonce.low >>> 0, object.Nonce.high >>> 0).toNumber(true);
                if (object.Value != null)
                    if (typeof object.Value === "string")
                        $util.base64.decode(object.Value, message.Value = $util.newBuffer($util.base64.length(object.Value)), 0);
                    else if (object.Value.length >= 0)
                        message.Value = object.Value;
                if (object.RcvAddr != null)
                    if (typeof object.RcvAddr === "string")
                        $util.base64.decode(object.RcvAddr, message.RcvAddr = $util.newBuffer($util.base64.length(object.RcvAddr)), 0);
                    else if (object.RcvAddr.length >= 0)
                        message.RcvAddr = object.RcvAddr;
                if (object.RcvUserName != null)
                    if (typeof object.RcvUserName === "string")
                        $util.base64.decode(object.RcvUserName, message.RcvUserName = $util.newBuffer($util.base64.length(object.RcvUserName)), 0);
                    else if (object.RcvUserName.length >= 0)
                        message.RcvUserName = object.RcvUserName;
                if (object.SndAddr != null)
                    if (typeof object.SndAddr === "string")
                        $util.base64.decode(object.SndAddr, message.SndAddr = $util.newBuffer($util.base64.length(object.SndAddr)), 0);
                    else if (object.SndAddr.length >= 0)
                        message.SndAddr = object.SndAddr;
                if (object.SndUserName != null)
                    if (typeof object.SndUserName === "string")
                        $util.base64.decode(object.SndUserName, message.SndUserName = $util.newBuffer($util.base64.length(object.SndUserName)), 0);
                    else if (object.SndUserName.length >= 0)
                        message.SndUserName = object.SndUserName;
                if (object.GasPrice != null)
                    if ($util.Long)
                        message.GasPrice = $util.Long.fromValue(object.GasPrice, true);
                    else if (typeof object.GasPrice === "string")
                        message.GasPrice = parseInt(object.GasPrice, 10);
                    else if (typeof object.GasPrice === "number")
                        message.GasPrice = object.GasPrice;
                    else if (typeof object.GasPrice === "object")
                        message.GasPrice = new $util.LongBits(object.GasPrice.low >>> 0, object.GasPrice.high >>> 0).toNumber(true);
                if (object.GasLimit != null)
                    if ($util.Long)
                        message.GasLimit = $util.Long.fromValue(object.GasLimit, true);
                    else if (typeof object.GasLimit === "string")
                        message.GasLimit = parseInt(object.GasLimit, 10);
                    else if (typeof object.GasLimit === "number")
                        message.GasLimit = object.GasLimit;
                    else if (typeof object.GasLimit === "object")
                        message.GasLimit = new $util.LongBits(object.GasLimit.low >>> 0, object.GasLimit.high >>> 0).toNumber(true);
                if (object.Data != null)
                    if (typeof object.Data === "string")
                        $util.base64.decode(object.Data, message.Data = $util.newBuffer($util.base64.length(object.Data)), 0);
                    else if (object.Data.length >= 0)
                        message.Data = object.Data;
                if (object.ChainID != null)
                    if (typeof object.ChainID === "string")
                        $util.base64.decode(object.ChainID, message.ChainID = $util.newBuffer($util.base64.length(object.ChainID)), 0);
                    else if (object.ChainID.length >= 0)
                        message.ChainID = object.ChainID;
                if (object.Version != null)
                    message.Version = object.Version >>> 0;
                if (object.Signature != null)
                    if (typeof object.Signature === "string")
                        $util.base64.decode(object.Signature, message.Signature = $util.newBuffer($util.base64.length(object.Signature)), 0);
                    else if (object.Signature.length >= 0)
                        message.Signature = object.Signature;
                if (object.Options != null)
                    message.Options = object.Options >>> 0;
                if (object.GuardianAddr != null)
                    if (typeof object.GuardianAddr === "string")
                        $util.base64.decode(object.GuardianAddr, message.GuardianAddr = $util.newBuffer($util.base64.length(object.GuardianAddr)), 0);
                    else if (object.GuardianAddr.length >= 0)
                        message.GuardianAddr = object.GuardianAddr;
                if (object.GuardianSignature != null)
                    if (typeof object.GuardianSignature === "string")
                        $util.base64.decode(object.GuardianSignature, message.GuardianSignature = $util.newBuffer($util.base64.length(object.GuardianSignature)), 0);
                    else if (object.GuardianSignature.length >= 0)
                        message.GuardianSignature = object.GuardianSignature;
                if (object.Relayer != null)
                    if (typeof object.Relayer === "string")
                        $util.base64.decode(object.Relayer, message.Relayer = $util.newBuffer($util.base64.length(object.Relayer)), 0);
                    else if (object.Relayer.length >= 0)
                        message.Relayer = object.Relayer;
                if (object.RelayerSignature != null)
                    if (typeof object.RelayerSignature === "string")
                        $util.base64.decode(object.RelayerSignature, message.RelayerSignature = $util.newBuffer($util.base64.length(object.RelayerSignature)), 0);
                    else if (object.RelayerSignature.length >= 0)
                        message.RelayerSignature = object.RelayerSignature;
                if (object.Authentication != null) {
                    if (!$util.isObject(object.Authentication))
                        throw TypeError(".proto.Transaction.Authentication: object expected");
                    message.Authentication = $root.proto.AccountAuthentication.fromObject(object.Authentication, long + 1);
                }
                return message;
            };
    
            /**
             * Creates a plain object from a Transaction message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.Transaction
             * @static
             * @param {proto.Transaction} message Transaction
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            Transaction.toObject = function toObject(message, options, q) {
                if (!options)
                    options = {};
                if (q === undefined)
                    q = 0;
                if (q > $util.recursionLimit)
                    throw Error("max depth exceeded");
                var object = {};
                if (options.defaults) {
                    if ($util.Long) {
                        var long = new $util.Long(0, 0, true);
                        object.Nonce = options.longs === String ? long.toString() : options.longs === Number ? long.toNumber() : typeof BigInt !== "undefined" && options.longs === BigInt ? long.toBigInt() : long;
                    } else
                        object.Nonce = options.longs === String ? "0" : typeof BigInt !== "undefined" && options.longs === BigInt ? BigInt("0") : 0;
                    if (options.bytes === String)
                        object.Value = "";
                    else {
                        object.Value = [];
                        if (options.bytes !== Array)
                            object.Value = $util.newBuffer(object.Value);
                    }
                    if (options.bytes === String)
                        object.RcvAddr = "";
                    else {
                        object.RcvAddr = [];
                        if (options.bytes !== Array)
                            object.RcvAddr = $util.newBuffer(object.RcvAddr);
                    }
                    if (options.bytes === String)
                        object.RcvUserName = "";
                    else {
                        object.RcvUserName = [];
                        if (options.bytes !== Array)
                            object.RcvUserName = $util.newBuffer(object.RcvUserName);
                    }
                    if (options.bytes === String)
                        object.SndAddr = "";
                    else {
                        object.SndAddr = [];
                        if (options.bytes !== Array)
                            object.SndAddr = $util.newBuffer(object.SndAddr);
                    }
                    if (options.bytes === String)
                        object.SndUserName = "";
                    else {
                        object.SndUserName = [];
                        if (options.bytes !== Array)
                            object.SndUserName = $util.newBuffer(object.SndUserName);
                    }
                    if ($util.Long) {
                        var long = new $util.Long(0, 0, true);
                        object.GasPrice = options.longs === String ? long.toString() : options.longs === Number ? long.toNumber() : typeof BigInt !== "undefined" && options.longs === BigInt ? long.toBigInt() : long;
                    } else
                        object.GasPrice = options.longs === String ? "0" : typeof BigInt !== "undefined" && options.longs === BigInt ? BigInt("0") : 0;
                    if ($util.Long) {
                        var long = new $util.Long(0, 0, true);
                        object.GasLimit = options.longs === String ? long.toString() : options.longs === Number ? long.toNumber() : typeof BigInt !== "undefined" && options.longs === BigInt ? long.toBigInt() : long;
                    } else
                        object.GasLimit = options.longs === String ? "0" : typeof BigInt !== "undefined" && options.longs === BigInt ? BigInt("0") : 0;
                    if (options.bytes === String)
                        object.Data = "";
                    else {
                        object.Data = [];
                        if (options.bytes !== Array)
                            object.Data = $util.newBuffer(object.Data);
                    }
                    if (options.bytes === String)
                        object.ChainID = "";
                    else {
                        object.ChainID = [];
                        if (options.bytes !== Array)
                            object.ChainID = $util.newBuffer(object.ChainID);
                    }
                    object.Version = 0;
                    if (options.bytes === String)
                        object.Signature = "";
                    else {
                        object.Signature = [];
                        if (options.bytes !== Array)
                            object.Signature = $util.newBuffer(object.Signature);
                    }
                    object.Options = 0;
                    if (options.bytes === String)
                        object.GuardianAddr = "";
                    else {
                        object.GuardianAddr = [];
                        if (options.bytes !== Array)
                            object.GuardianAddr = $util.newBuffer(object.GuardianAddr);
                    }
                    if (options.bytes === String)
                        object.GuardianSignature = "";
                    else {
                        object.GuardianSignature = [];
                        if (options.bytes !== Array)
                            object.GuardianSignature = $util.newBuffer(object.GuardianSignature);
                    }
                    if (options.bytes === String)
                        object.Relayer = "";
                    else {
                        object.Relayer = [];
                        if (options.bytes !== Array)
                            object.Relayer = $util.newBuffer(object.Relayer);
                    }
                    if (options.bytes === String)
                        object.RelayerSignature = "";
                    else {
                        object.RelayerSignature = [];
                        if (options.bytes !== Array)
                            object.RelayerSignature = $util.newBuffer(object.RelayerSignature);
                    }
                    object.Authentication = null;
                }
                if (message.Nonce != null && Object.hasOwnProperty.call(message, "Nonce"))
                    if (typeof BigInt !== "undefined" && options.longs === BigInt)
                        object.Nonce = typeof message.Nonce === "number" ? BigInt(message.Nonce) : $util.Long.fromBits(message.Nonce.low >>> 0, message.Nonce.high >>> 0, true).toBigInt();
                    else if (typeof message.Nonce === "number")
                        object.Nonce = options.longs === String ? String(message.Nonce) : message.Nonce;
                    else
                        object.Nonce = options.longs === String ? $util.Long.prototype.toString.call(message.Nonce) : options.longs === Number ? new $util.LongBits(message.Nonce.low >>> 0, message.Nonce.high >>> 0).toNumber(true) : message.Nonce;
                if (message.Value != null && Object.hasOwnProperty.call(message, "Value"))
                    object.Value = options.bytes === String ? $util.base64.encode(message.Value, 0, message.Value.length) : options.bytes === Array ? Array.prototype.slice.call(message.Value) : message.Value;
                if (message.RcvAddr != null && Object.hasOwnProperty.call(message, "RcvAddr"))
                    object.RcvAddr = options.bytes === String ? $util.base64.encode(message.RcvAddr, 0, message.RcvAddr.length) : options.bytes === Array ? Array.prototype.slice.call(message.RcvAddr) : message.RcvAddr;
                if (message.RcvUserName != null && Object.hasOwnProperty.call(message, "RcvUserName"))
                    object.RcvUserName = options.bytes === String ? $util.base64.encode(message.RcvUserName, 0, message.RcvUserName.length) : options.bytes === Array ? Array.prototype.slice.call(message.RcvUserName) : message.RcvUserName;
                if (message.SndAddr != null && Object.hasOwnProperty.call(message, "SndAddr"))
                    object.SndAddr = options.bytes === String ? $util.base64.encode(message.SndAddr, 0, message.SndAddr.length) : options.bytes === Array ? Array.prototype.slice.call(message.SndAddr) : message.SndAddr;
                if (message.SndUserName != null && Object.hasOwnProperty.call(message, "SndUserName"))
                    object.SndUserName = options.bytes === String ? $util.base64.encode(message.SndUserName, 0, message.SndUserName.length) : options.bytes === Array ? Array.prototype.slice.call(message.SndUserName) : message.SndUserName;
                if (message.GasPrice != null && Object.hasOwnProperty.call(message, "GasPrice"))
                    if (typeof BigInt !== "undefined" && options.longs === BigInt)
                        object.GasPrice = typeof message.GasPrice === "number" ? BigInt(message.GasPrice) : $util.Long.fromBits(message.GasPrice.low >>> 0, message.GasPrice.high >>> 0, true).toBigInt();
                    else if (typeof message.GasPrice === "number")
                        object.GasPrice = options.longs === String ? String(message.GasPrice) : message.GasPrice;
                    else
                        object.GasPrice = options.longs === String ? $util.Long.prototype.toString.call(message.GasPrice) : options.longs === Number ? new $util.LongBits(message.GasPrice.low >>> 0, message.GasPrice.high >>> 0).toNumber(true) : message.GasPrice;
                if (message.GasLimit != null && Object.hasOwnProperty.call(message, "GasLimit"))
                    if (typeof BigInt !== "undefined" && options.longs === BigInt)
                        object.GasLimit = typeof message.GasLimit === "number" ? BigInt(message.GasLimit) : $util.Long.fromBits(message.GasLimit.low >>> 0, message.GasLimit.high >>> 0, true).toBigInt();
                    else if (typeof message.GasLimit === "number")
                        object.GasLimit = options.longs === String ? String(message.GasLimit) : message.GasLimit;
                    else
                        object.GasLimit = options.longs === String ? $util.Long.prototype.toString.call(message.GasLimit) : options.longs === Number ? new $util.LongBits(message.GasLimit.low >>> 0, message.GasLimit.high >>> 0).toNumber(true) : message.GasLimit;
                if (message.Data != null && Object.hasOwnProperty.call(message, "Data"))
                    object.Data = options.bytes === String ? $util.base64.encode(message.Data, 0, message.Data.length) : options.bytes === Array ? Array.prototype.slice.call(message.Data) : message.Data;
                if (message.ChainID != null && Object.hasOwnProperty.call(message, "ChainID"))
                    object.ChainID = options.bytes === String ? $util.base64.encode(message.ChainID, 0, message.ChainID.length) : options.bytes === Array ? Array.prototype.slice.call(message.ChainID) : message.ChainID;
                if (message.Version != null && Object.hasOwnProperty.call(message, "Version"))
                    object.Version = message.Version;
                if (message.Signature != null && Object.hasOwnProperty.call(message, "Signature"))
                    object.Signature = options.bytes === String ? $util.base64.encode(message.Signature, 0, message.Signature.length) : options.bytes === Array ? Array.prototype.slice.call(message.Signature) : message.Signature;
                if (message.Options != null && Object.hasOwnProperty.call(message, "Options"))
                    object.Options = message.Options;
                if (message.GuardianAddr != null && Object.hasOwnProperty.call(message, "GuardianAddr"))
                    object.GuardianAddr = options.bytes === String ? $util.base64.encode(message.GuardianAddr, 0, message.GuardianAddr.length) : options.bytes === Array ? Array.prototype.slice.call(message.GuardianAddr) : message.GuardianAddr;
                if (message.GuardianSignature != null && Object.hasOwnProperty.call(message, "GuardianSignature"))
                    object.GuardianSignature = options.bytes === String ? $util.base64.encode(message.GuardianSignature, 0, message.GuardianSignature.length) : options.bytes === Array ? Array.prototype.slice.call(message.GuardianSignature) : message.GuardianSignature;
                if (message.Relayer != null && Object.hasOwnProperty.call(message, "Relayer"))
                    object.Relayer = options.bytes === String ? $util.base64.encode(message.Relayer, 0, message.Relayer.length) : options.bytes === Array ? Array.prototype.slice.call(message.Relayer) : message.Relayer;
                if (message.RelayerSignature != null && Object.hasOwnProperty.call(message, "RelayerSignature"))
                    object.RelayerSignature = options.bytes === String ? $util.base64.encode(message.RelayerSignature, 0, message.RelayerSignature.length) : options.bytes === Array ? Array.prototype.slice.call(message.RelayerSignature) : message.RelayerSignature;
                if (message.Authentication != null && Object.hasOwnProperty.call(message, "Authentication"))
                    object.Authentication = $root.proto.AccountAuthentication.toObject(message.Authentication, options, q + 1);
                return object;
            };
    
            /**
             * Converts this Transaction to JSON.
             * @function toJSON
             * @memberof proto.Transaction
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            Transaction.prototype.toJSON = function toJSON() {
                return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
            };
    
            /**
             * Gets the default type url for Transaction
             * @function getTypeUrl
             * @memberof proto.Transaction
             * @static
             * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns {string} The default type url
             */
            Transaction.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
                if (typeUrlPrefix === undefined) {
                    typeUrlPrefix = "type.googleapis.com";
                }
                return typeUrlPrefix + "/proto.Transaction";
            };
    
            return Transaction;
        })();
    
        proto.AccountAuthentication = (function() {
    
            /**
             * Properties of an AccountAuthentication.
             * @memberof proto
             * @interface IAccountAuthentication
             * @property {number|null} [formatVersion] AccountAuthentication formatVersion
             * @property {number|Long|null} [policyVersion] AccountAuthentication policyVersion
             * @property {number|null} [schemeID] AccountAuthentication schemeID
             * @property {Uint8Array|null} [publicKey] AccountAuthentication publicKey
             * @property {Uint8Array|null} [signature] AccountAuthentication signature
             * @property {number|null} [operation] AccountAuthentication operation
             * @property {number|null} [requestedSchemeID] AccountAuthentication requestedSchemeID
             * @property {Uint8Array|null} [requestedPublicKey] AccountAuthentication requestedPublicKey
             * @property {Uint8Array|null} [possessionSignature] AccountAuthentication possessionSignature
             */
    
            /**
             * Constructs a new AccountAuthentication.
             * @memberof proto
             * @classdesc Represents an AccountAuthentication.
             * @implements IAccountAuthentication
             * @constructor
             * @param {proto.IAccountAuthentication=} [properties] Properties to set
             */
            function AccountAuthentication(properties) {
                if (properties)
                    for (var keys = Object.keys(properties), i = 0; i < keys.length; ++i)
                        if (properties[keys[i]] != null && keys[i] !== "__proto__")
                            this[keys[i]] = properties[keys[i]];
            }
    
            /**
             * AccountAuthentication formatVersion.
             * @member {number} formatVersion
             * @memberof proto.AccountAuthentication
             * @instance
             */
            AccountAuthentication.prototype.formatVersion = 0;
    
            /**
             * AccountAuthentication policyVersion.
             * @member {number|Long} policyVersion
             * @memberof proto.AccountAuthentication
             * @instance
             */
            AccountAuthentication.prototype.policyVersion = $util.Long ? $util.Long.fromBits(0,0,true) : 0;
    
            /**
             * AccountAuthentication schemeID.
             * @member {number} schemeID
             * @memberof proto.AccountAuthentication
             * @instance
             */
            AccountAuthentication.prototype.schemeID = 0;
    
            /**
             * AccountAuthentication publicKey.
             * @member {Uint8Array} publicKey
             * @memberof proto.AccountAuthentication
             * @instance
             */
            AccountAuthentication.prototype.publicKey = $util.newBuffer([]);
    
            /**
             * AccountAuthentication signature.
             * @member {Uint8Array} signature
             * @memberof proto.AccountAuthentication
             * @instance
             */
            AccountAuthentication.prototype.signature = $util.newBuffer([]);
    
            /**
             * AccountAuthentication operation.
             * @member {number} operation
             * @memberof proto.AccountAuthentication
             * @instance
             */
            AccountAuthentication.prototype.operation = 0;
    
            /**
             * AccountAuthentication requestedSchemeID.
             * @member {number} requestedSchemeID
             * @memberof proto.AccountAuthentication
             * @instance
             */
            AccountAuthentication.prototype.requestedSchemeID = 0;
    
            /**
             * AccountAuthentication requestedPublicKey.
             * @member {Uint8Array} requestedPublicKey
             * @memberof proto.AccountAuthentication
             * @instance
             */
            AccountAuthentication.prototype.requestedPublicKey = $util.newBuffer([]);
    
            /**
             * AccountAuthentication possessionSignature.
             * @member {Uint8Array} possessionSignature
             * @memberof proto.AccountAuthentication
             * @instance
             */
            AccountAuthentication.prototype.possessionSignature = $util.newBuffer([]);
    
            /**
             * Creates a new AccountAuthentication instance using the specified properties.
             * @function create
             * @memberof proto.AccountAuthentication
             * @static
             * @param {proto.IAccountAuthentication=} [properties] Properties to set
             * @returns {proto.AccountAuthentication} AccountAuthentication instance
             */
            AccountAuthentication.create = function create(properties) {
                return new AccountAuthentication(properties);
            };
    
            /**
             * Encodes the specified AccountAuthentication message. Does not implicitly {@link proto.AccountAuthentication.verify|verify} messages.
             * @function encode
             * @memberof proto.AccountAuthentication
             * @static
             * @param {proto.IAccountAuthentication} message AccountAuthentication message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            AccountAuthentication.encode = function encode(message, writer, q) {
                if (!writer)
                    writer = $Writer.create();
                if (q === undefined)
                    q = 0;
                if (q > $util.recursionLimit)
                    throw Error("max depth exceeded");
                if (message.formatVersion != null && Object.hasOwnProperty.call(message, "formatVersion"))
                    writer.uint32(/* id 1, wireType 0 =*/8).uint32(message.formatVersion);
                if (message.policyVersion != null && Object.hasOwnProperty.call(message, "policyVersion"))
                    writer.uint32(/* id 2, wireType 0 =*/16).uint64(message.policyVersion);
                if (message.schemeID != null && Object.hasOwnProperty.call(message, "schemeID"))
                    writer.uint32(/* id 3, wireType 0 =*/24).uint32(message.schemeID);
                if (message.publicKey != null && Object.hasOwnProperty.call(message, "publicKey"))
                    writer.uint32(/* id 4, wireType 2 =*/34).bytes(message.publicKey);
                if (message.signature != null && Object.hasOwnProperty.call(message, "signature"))
                    writer.uint32(/* id 5, wireType 2 =*/42).bytes(message.signature);
                if (message.operation != null && Object.hasOwnProperty.call(message, "operation"))
                    writer.uint32(/* id 6, wireType 0 =*/48).uint32(message.operation);
                if (message.requestedSchemeID != null && Object.hasOwnProperty.call(message, "requestedSchemeID"))
                    writer.uint32(/* id 7, wireType 0 =*/56).uint32(message.requestedSchemeID);
                if (message.requestedPublicKey != null && Object.hasOwnProperty.call(message, "requestedPublicKey"))
                    writer.uint32(/* id 8, wireType 2 =*/66).bytes(message.requestedPublicKey);
                if (message.possessionSignature != null && Object.hasOwnProperty.call(message, "possessionSignature"))
                    writer.uint32(/* id 9, wireType 2 =*/74).bytes(message.possessionSignature);
                return writer;
            };
    
            /**
             * Encodes the specified AccountAuthentication message, length delimited. Does not implicitly {@link proto.AccountAuthentication.verify|verify} messages.
             * @function encodeDelimited
             * @memberof proto.AccountAuthentication
             * @static
             * @param {proto.IAccountAuthentication} message AccountAuthentication message or plain object to encode
             * @param {$protobuf.Writer} [writer] Writer to encode to
             * @returns {$protobuf.Writer} Writer
             */
            AccountAuthentication.encodeDelimited = function encodeDelimited(message, writer) {
                return this.encode(message, writer && writer.len ? writer.fork() : writer).ldelim();
            };
    
            /**
             * Decodes an AccountAuthentication message from the specified reader or buffer.
             * @function decode
             * @memberof proto.AccountAuthentication
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @param {number} [length] Message length if known beforehand
             * @returns {proto.AccountAuthentication} AccountAuthentication
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            AccountAuthentication.decode = function decode(reader, length, error, long) {
                if (!(reader instanceof $Reader))
                    reader = $Reader.create(reader);
                if (long === undefined)
                    long = 0;
                if (long > $Reader.recursionLimit)
                    throw Error("maximum nesting depth exceeded");
                var end, message;
                if (length === undefined)
                    end = reader.len;
                else {
                    end = reader.pos + length;
                    if (end > reader.len)
                        throw RangeError("index out of range");
                    length = reader.len;
                    reader.len = end;
                }
                message = new $root.proto.AccountAuthentication();
                while (reader.pos < end) {
                    var tag = reader.uint32();
                    if (tag === error)
                        break;
                    switch (tag >>> 3) {
                    case 1: {
                            message.formatVersion = reader.uint32();
                            break;
                        }
                    case 2: {
                            message.policyVersion = reader.uint64();
                            break;
                        }
                    case 3: {
                            message.schemeID = reader.uint32();
                            break;
                        }
                    case 4: {
                            message.publicKey = reader.bytes();
                            break;
                        }
                    case 5: {
                            message.signature = reader.bytes();
                            break;
                        }
                    case 6: {
                            message.operation = reader.uint32();
                            break;
                        }
                    case 7: {
                            message.requestedSchemeID = reader.uint32();
                            break;
                        }
                    case 8: {
                            message.requestedPublicKey = reader.bytes();
                            break;
                        }
                    case 9: {
                            message.possessionSignature = reader.bytes();
                            break;
                        }
                    default:
                        reader.skipType(tag & 7, long);
                        break;
                    }
                }
                if (length !== undefined) {
                    if (reader.pos !== end)
                        throw RangeError("index out of range");
                    reader.len = length;
                }
                return message;
            };
    
            /**
             * Decodes an AccountAuthentication message from the specified reader or buffer, length delimited.
             * @function decodeDelimited
             * @memberof proto.AccountAuthentication
             * @static
             * @param {$protobuf.Reader|Uint8Array} reader Reader or buffer to decode from
             * @returns {proto.AccountAuthentication} AccountAuthentication
             * @throws {Error} If the payload is not a reader or valid buffer
             * @throws {$protobuf.util.ProtocolError} If required fields are missing
             */
            AccountAuthentication.decodeDelimited = function decodeDelimited(reader) {
                if (!(reader instanceof $Reader))
                    reader = new $Reader(reader);
                return this.decode(reader, reader.uint32());
            };
    
            /**
             * Verifies an AccountAuthentication message.
             * @function verify
             * @memberof proto.AccountAuthentication
             * @static
             * @param {Object.<string,*>} message Plain object to verify
             * @returns {string|null} `null` if valid, otherwise the reason why it is not
             */
            AccountAuthentication.verify = function verify(message, long) {
                if (typeof message !== "object" || message === null)
                    return "object expected";
                if (long === undefined)
                    long = 0;
                if (long > $util.recursionLimit)
                    return "maximum nesting depth exceeded";
                if (message.formatVersion != null && Object.hasOwnProperty.call(message, "formatVersion"))
                    if (!$util.isInteger(message.formatVersion))
                        return "formatVersion: integer expected";
                if (message.policyVersion != null && Object.hasOwnProperty.call(message, "policyVersion"))
                    if (!$util.isInteger(message.policyVersion) && !(message.policyVersion && $util.isInteger(message.policyVersion.low) && $util.isInteger(message.policyVersion.high)))
                        return "policyVersion: integer|Long expected";
                if (message.schemeID != null && Object.hasOwnProperty.call(message, "schemeID"))
                    if (!$util.isInteger(message.schemeID))
                        return "schemeID: integer expected";
                if (message.publicKey != null && Object.hasOwnProperty.call(message, "publicKey"))
                    if (!(message.publicKey && typeof message.publicKey.length === "number" || $util.isString(message.publicKey)))
                        return "publicKey: buffer expected";
                if (message.signature != null && Object.hasOwnProperty.call(message, "signature"))
                    if (!(message.signature && typeof message.signature.length === "number" || $util.isString(message.signature)))
                        return "signature: buffer expected";
                if (message.operation != null && Object.hasOwnProperty.call(message, "operation"))
                    if (!$util.isInteger(message.operation))
                        return "operation: integer expected";
                if (message.requestedSchemeID != null && Object.hasOwnProperty.call(message, "requestedSchemeID"))
                    if (!$util.isInteger(message.requestedSchemeID))
                        return "requestedSchemeID: integer expected";
                if (message.requestedPublicKey != null && Object.hasOwnProperty.call(message, "requestedPublicKey"))
                    if (!(message.requestedPublicKey && typeof message.requestedPublicKey.length === "number" || $util.isString(message.requestedPublicKey)))
                        return "requestedPublicKey: buffer expected";
                if (message.possessionSignature != null && Object.hasOwnProperty.call(message, "possessionSignature"))
                    if (!(message.possessionSignature && typeof message.possessionSignature.length === "number" || $util.isString(message.possessionSignature)))
                        return "possessionSignature: buffer expected";
                return null;
            };
    
            /**
             * Creates an AccountAuthentication message from a plain object. Also converts values to their respective internal types.
             * @function fromObject
             * @memberof proto.AccountAuthentication
             * @static
             * @param {Object.<string,*>} object Plain object
             * @returns {proto.AccountAuthentication} AccountAuthentication
             */
            AccountAuthentication.fromObject = function fromObject(object, long) {
                if (object instanceof $root.proto.AccountAuthentication)
                    return object;
                if (!$util.isObject(object))
                    throw TypeError(".proto.AccountAuthentication: object expected");
                if (long === undefined)
                    long = 0;
                if (long > $util.recursionLimit)
                    throw Error("maximum nesting depth exceeded");
                var message = new $root.proto.AccountAuthentication();
                if (object.formatVersion != null)
                    message.formatVersion = object.formatVersion >>> 0;
                if (object.policyVersion != null)
                    if ($util.Long)
                        message.policyVersion = $util.Long.fromValue(object.policyVersion, true);
                    else if (typeof object.policyVersion === "string")
                        message.policyVersion = parseInt(object.policyVersion, 10);
                    else if (typeof object.policyVersion === "number")
                        message.policyVersion = object.policyVersion;
                    else if (typeof object.policyVersion === "object")
                        message.policyVersion = new $util.LongBits(object.policyVersion.low >>> 0, object.policyVersion.high >>> 0).toNumber(true);
                if (object.schemeID != null)
                    message.schemeID = object.schemeID >>> 0;
                if (object.publicKey != null)
                    if (typeof object.publicKey === "string")
                        $util.base64.decode(object.publicKey, message.publicKey = $util.newBuffer($util.base64.length(object.publicKey)), 0);
                    else if (object.publicKey.length >= 0)
                        message.publicKey = object.publicKey;
                if (object.signature != null)
                    if (typeof object.signature === "string")
                        $util.base64.decode(object.signature, message.signature = $util.newBuffer($util.base64.length(object.signature)), 0);
                    else if (object.signature.length >= 0)
                        message.signature = object.signature;
                if (object.operation != null)
                    message.operation = object.operation >>> 0;
                if (object.requestedSchemeID != null)
                    message.requestedSchemeID = object.requestedSchemeID >>> 0;
                if (object.requestedPublicKey != null)
                    if (typeof object.requestedPublicKey === "string")
                        $util.base64.decode(object.requestedPublicKey, message.requestedPublicKey = $util.newBuffer($util.base64.length(object.requestedPublicKey)), 0);
                    else if (object.requestedPublicKey.length >= 0)
                        message.requestedPublicKey = object.requestedPublicKey;
                if (object.possessionSignature != null)
                    if (typeof object.possessionSignature === "string")
                        $util.base64.decode(object.possessionSignature, message.possessionSignature = $util.newBuffer($util.base64.length(object.possessionSignature)), 0);
                    else if (object.possessionSignature.length >= 0)
                        message.possessionSignature = object.possessionSignature;
                return message;
            };
    
            /**
             * Creates a plain object from an AccountAuthentication message. Also converts values to other types if specified.
             * @function toObject
             * @memberof proto.AccountAuthentication
             * @static
             * @param {proto.AccountAuthentication} message AccountAuthentication
             * @param {$protobuf.IConversionOptions} [options] Conversion options
             * @returns {Object.<string,*>} Plain object
             */
            AccountAuthentication.toObject = function toObject(message, options, q) {
                if (!options)
                    options = {};
                if (q === undefined)
                    q = 0;
                if (q > $util.recursionLimit)
                    throw Error("max depth exceeded");
                var object = {};
                if (options.defaults) {
                    object.formatVersion = 0;
                    if ($util.Long) {
                        var long = new $util.Long(0, 0, true);
                        object.policyVersion = options.longs === String ? long.toString() : options.longs === Number ? long.toNumber() : typeof BigInt !== "undefined" && options.longs === BigInt ? long.toBigInt() : long;
                    } else
                        object.policyVersion = options.longs === String ? "0" : typeof BigInt !== "undefined" && options.longs === BigInt ? BigInt("0") : 0;
                    object.schemeID = 0;
                    if (options.bytes === String)
                        object.publicKey = "";
                    else {
                        object.publicKey = [];
                        if (options.bytes !== Array)
                            object.publicKey = $util.newBuffer(object.publicKey);
                    }
                    if (options.bytes === String)
                        object.signature = "";
                    else {
                        object.signature = [];
                        if (options.bytes !== Array)
                            object.signature = $util.newBuffer(object.signature);
                    }
                    object.operation = 0;
                    object.requestedSchemeID = 0;
                    if (options.bytes === String)
                        object.requestedPublicKey = "";
                    else {
                        object.requestedPublicKey = [];
                        if (options.bytes !== Array)
                            object.requestedPublicKey = $util.newBuffer(object.requestedPublicKey);
                    }
                    if (options.bytes === String)
                        object.possessionSignature = "";
                    else {
                        object.possessionSignature = [];
                        if (options.bytes !== Array)
                            object.possessionSignature = $util.newBuffer(object.possessionSignature);
                    }
                }
                if (message.formatVersion != null && Object.hasOwnProperty.call(message, "formatVersion"))
                    object.formatVersion = message.formatVersion;
                if (message.policyVersion != null && Object.hasOwnProperty.call(message, "policyVersion"))
                    if (typeof BigInt !== "undefined" && options.longs === BigInt)
                        object.policyVersion = typeof message.policyVersion === "number" ? BigInt(message.policyVersion) : $util.Long.fromBits(message.policyVersion.low >>> 0, message.policyVersion.high >>> 0, true).toBigInt();
                    else if (typeof message.policyVersion === "number")
                        object.policyVersion = options.longs === String ? String(message.policyVersion) : message.policyVersion;
                    else
                        object.policyVersion = options.longs === String ? $util.Long.prototype.toString.call(message.policyVersion) : options.longs === Number ? new $util.LongBits(message.policyVersion.low >>> 0, message.policyVersion.high >>> 0).toNumber(true) : message.policyVersion;
                if (message.schemeID != null && Object.hasOwnProperty.call(message, "schemeID"))
                    object.schemeID = message.schemeID;
                if (message.publicKey != null && Object.hasOwnProperty.call(message, "publicKey"))
                    object.publicKey = options.bytes === String ? $util.base64.encode(message.publicKey, 0, message.publicKey.length) : options.bytes === Array ? Array.prototype.slice.call(message.publicKey) : message.publicKey;
                if (message.signature != null && Object.hasOwnProperty.call(message, "signature"))
                    object.signature = options.bytes === String ? $util.base64.encode(message.signature, 0, message.signature.length) : options.bytes === Array ? Array.prototype.slice.call(message.signature) : message.signature;
                if (message.operation != null && Object.hasOwnProperty.call(message, "operation"))
                    object.operation = message.operation;
                if (message.requestedSchemeID != null && Object.hasOwnProperty.call(message, "requestedSchemeID"))
                    object.requestedSchemeID = message.requestedSchemeID;
                if (message.requestedPublicKey != null && Object.hasOwnProperty.call(message, "requestedPublicKey"))
                    object.requestedPublicKey = options.bytes === String ? $util.base64.encode(message.requestedPublicKey, 0, message.requestedPublicKey.length) : options.bytes === Array ? Array.prototype.slice.call(message.requestedPublicKey) : message.requestedPublicKey;
                if (message.possessionSignature != null && Object.hasOwnProperty.call(message, "possessionSignature"))
                    object.possessionSignature = options.bytes === String ? $util.base64.encode(message.possessionSignature, 0, message.possessionSignature.length) : options.bytes === Array ? Array.prototype.slice.call(message.possessionSignature) : message.possessionSignature;
                return object;
            };
    
            /**
             * Converts this AccountAuthentication to JSON.
             * @function toJSON
             * @memberof proto.AccountAuthentication
             * @instance
             * @returns {Object.<string,*>} JSON object
             */
            AccountAuthentication.prototype.toJSON = function toJSON() {
                return this.constructor.toObject(this, $protobuf.util.toJSONOptions);
            };
    
            /**
             * Gets the default type url for AccountAuthentication
             * @function getTypeUrl
             * @memberof proto.AccountAuthentication
             * @static
             * @param {string} [typeUrlPrefix] your custom typeUrlPrefix(default "type.googleapis.com")
             * @returns {string} The default type url
             */
            AccountAuthentication.getTypeUrl = function getTypeUrl(typeUrlPrefix) {
                if (typeUrlPrefix === undefined) {
                    typeUrlPrefix = "type.googleapis.com";
                }
                return typeUrlPrefix + "/proto.AccountAuthentication";
            };
    
            return AccountAuthentication;
        })();
    
        return proto;
    })();

    return $root;
});
