"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Result = exports.ValueObject = void 0;
class ValueObject {
    props;
    constructor(props) {
        this.props = Object.freeze(props);
    }
    equals(other) {
        return JSON.stringify(this.props) === JSON.stringify(other.props);
    }
}
exports.ValueObject = ValueObject;
class Result {
    isSuccess;
    isFailure;
    _error;
    _value;
    constructor(isSuccess, error, value) {
        this.isSuccess = isSuccess;
        this.isFailure = !isSuccess;
        this._error = error;
        this._value = value;
    }
    get value() {
        if (!this.isSuccess)
            throw new Error('Cannot get value from failed result');
        return this._value;
    }
    get error() {
        if (this.isSuccess)
            throw new Error('Cannot get error from successful result');
        return this._error;
    }
    static ok(value) {
        return new Result(true, null, value);
    }
    static fail(error) {
        return new Result(false, error, null);
    }
}
exports.Result = Result;
//# sourceMappingURL=base.entity.js.map