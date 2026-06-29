"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserRole = exports.PaymentMethod = exports.SaleOrderStatus = exports.ProductType = exports.IndustryType = void 0;
var IndustryType;
(function (IndustryType) {
    IndustryType["RETAIL_GENERAL"] = "RETAIL_GENERAL";
    IndustryType["SUPERMARKET"] = "SUPERMARKET";
    IndustryType["ELECTRONICS"] = "ELECTRONICS";
    IndustryType["PHARMACY"] = "PHARMACY";
    IndustryType["GARMENTS"] = "GARMENTS";
    IndustryType["FUEL_STATION"] = "FUEL_STATION";
    IndustryType["BAKERY"] = "BAKERY";
    IndustryType["CAFE"] = "CAFE";
    IndustryType["SALON_SPA"] = "SALON_SPA";
    IndustryType["RESTAURANT_FINE_DINING"] = "RESTAURANT_FINE_DINING";
    IndustryType["RESTAURANT_QSR"] = "RESTAURANT_QSR";
    IndustryType["HOTEL"] = "HOTEL";
    IndustryType["HOSPITAL"] = "HOSPITAL";
    IndustryType["MANUFACTURING"] = "MANUFACTURING";
    IndustryType["REPAIR_CENTER"] = "REPAIR_CENTER";
    IndustryType["RENTAL"] = "RENTAL";
    IndustryType["WHOLESALE"] = "WHOLESALE";
})(IndustryType || (exports.IndustryType = IndustryType = {}));
var ProductType;
(function (ProductType) {
    ProductType["INVENTORY"] = "INVENTORY";
    ProductType["SERVICE"] = "SERVICE";
    ProductType["RECIPE"] = "RECIPE";
    ProductType["BUNDLE"] = "BUNDLE";
    ProductType["NON_INVENTORY"] = "NON_INVENTORY";
})(ProductType || (exports.ProductType = ProductType = {}));
var SaleOrderStatus;
(function (SaleOrderStatus) {
    SaleOrderStatus["DRAFT"] = "DRAFT";
    SaleOrderStatus["PENDING"] = "PENDING";
    SaleOrderStatus["CONFIRMED"] = "CONFIRMED";
    SaleOrderStatus["IN_PROGRESS"] = "IN_PROGRESS";
    SaleOrderStatus["COMPLETED"] = "COMPLETED";
    SaleOrderStatus["CANCELLED"] = "CANCELLED";
    SaleOrderStatus["REFUNDED"] = "REFUNDED";
})(SaleOrderStatus || (exports.SaleOrderStatus = SaleOrderStatus = {}));
var PaymentMethod;
(function (PaymentMethod) {
    PaymentMethod["CASH"] = "CASH";
    PaymentMethod["CREDIT_CARD"] = "CREDIT_CARD";
    PaymentMethod["DEBIT_CARD"] = "DEBIT_CARD";
    PaymentMethod["MOBILE_WALLET"] = "MOBILE_WALLET";
    PaymentMethod["BANK_TRANSFER"] = "BANK_TRANSFER";
    PaymentMethod["CHEQUE"] = "CHEQUE";
    PaymentMethod["GIFT_CARD"] = "GIFT_CARD";
    PaymentMethod["LOYALTY_POINTS"] = "LOYALTY_POINTS";
})(PaymentMethod || (exports.PaymentMethod = PaymentMethod = {}));
var UserRole;
(function (UserRole) {
    UserRole["SUPER_ADMIN"] = "SUPER_ADMIN";
    UserRole["ADMIN"] = "ADMIN";
    UserRole["MANAGER"] = "MANAGER";
    UserRole["SUPERVISOR"] = "SUPERVISOR";
    UserRole["CASHIER"] = "CASHIER";
    UserRole["WAITER"] = "WAITER";
    UserRole["CHEF"] = "CHEF";
    UserRole["PHARMACIST"] = "PHARMACIST";
    UserRole["WAREHOUSE_OPERATOR"] = "WAREHOUSE_OPERATOR";
    UserRole["ACCOUNTANT"] = "ACCOUNTANT";
    UserRole["VIEWER"] = "VIEWER";
})(UserRole || (exports.UserRole = UserRole = {}));
//# sourceMappingURL=industry-types.js.map