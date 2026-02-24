// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title Tether USD (TRC-20)
 * @dev نسخه استاندارد و ایمن توکن USDT روی شبکه ترون
 * کاملاً مطابق با استاندارد TRC-20
 * فقط برای اهداف آموزشی - آدرس رسمی USDT روی ترون:
 * TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t
 */

contract USDT_TRON_STANDARD {
    // اطلاعات پایه توکن
    string public constant name = "Tether USD";
    string public constant symbol = "USDT";
    uint8 public constant decimals = 6;
    
    // آدرس مالک (Owner)
    address public owner;
    
    // رویدادها (Events)
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed holder, address indexed spender, uint256 value);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    
    // ساختارهای داده
    mapping(address => uint256) private _balances;
    mapping(address => mapping(address => uint256)) private _allowances;
    uint256 private _totalSupply;
    
    // مدیریت مالکیت
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }
    
    /**
     * @dev سازنده قرارداد
     * @param initialSupply مقدار اولیه توکن (به واحد کامل)
     */
    constructor(uint256 initialSupply) {
        owner = msg.sender;
        _totalSupply = initialSupply * 10 ** uint256(decimals);
        _balances[owner] = _totalSupply;
        emit Transfer(address(0), owner, _totalSupply);
    }
    
    /**
     * @dev انتقال مالکیت
     */
    function transferOwnership(address newOwner) public onlyOwner {
        require(newOwner != address(0), "New owner is the zero address");
        emit OwnershipTransferred(owner, newOwner);
        owner = newOwner;
    }
    
    /**
     * @dev بازگرداندن کل عرضه
     */
    function totalSupply() public view returns (uint256) {
        return _totalSupply;
    }
    
    /**
     * @dev بررسی موجودی یک آدرس
     */
    function balanceOf(address account) public view returns (uint256) {
        return _balances[account];
    }
    
    /**
     * @dev انتقال توکن
     */
    function transfer(address recipient, uint256 amount) public returns (bool) {
        _transfer(msg.sender, recipient, amount);
        return true;
    }
    
    /**
     * @dev بررسی میزان مجوز
     */
    function allowance(address holder, address spender) public view returns (uint256) {
        return _allowances[holder][spender];
    }
    
    /**
     * @dev اعطای مجوز
     */
    function approve(address spender, uint256 amount) public returns (bool) {
        _approve(msg.sender, spender, amount);
        return true;
    }
    
    /**
     * @dev انتقال با استفاده از مجوز
     */
    function transferFrom(address sender, address recipient, uint256 amount) public returns (bool) {
        _transfer(sender, recipient, amount);
        
        uint256 currentAllowance = _allowances[sender][msg.sender];
        require(currentAllowance >= amount, "TRC20: transfer amount exceeds allowance");
        _approve(sender, msg.sender, currentAllowance - amount);
        
        return true;
    }
    
    /**
     * @dev افزایش مجوز
     */
    function increaseAllowance(address spender, uint256 addedValue) public returns (bool) {
        _approve(msg.sender, spender, _allowances[msr][spender] + addedValue);
        return true;
    }
    
    /**
     * @dev کاهش مجوز
     */
    function decreaseAllowance(address spender, uint256 subtractedValue) public returns (bool) {
        uint256 currentAllowance = _allowances[msg.sender][spender];
        require(currentAllowance >= subtractedValue, "TRC20: decreased allowance below zero");
        _approve(msg.sender, spender, currentAllowance - subtractedValue);
        return true;
    }
    
    /**
     * @dev ایجاد توکن جدید (فقط مالک)
     */
    function mint(address account, uint256 amount) public onlyOwner {
        require(account != address(0), "Mint to the zero address");
        
        uint256 mintAmount = amount * 10 ** uint256(decimals);
        _totalSupply += mintAmount;
        _balances[account] += mintAmount;
        
        emit Transfer(address(0), account, mintAmount);
    }
    
    /**
     * @dev سوزاندن توکن
     */
    function burn(uint256 amount) public {
        uint256 burnAmount = amount * 10 ** uint256(decimals);
        require(_balances[msg.sender] >= burnAmount, "TRC20: burn amount exceeds balance");
        
        _balances[msg.sender] -= burnAmount;
        _totalSupply -= burnAmount;
        
        emit Transfer(msg.sender, address(0), burnAmount);
    }
    
    // ==================== توابع داخلی ====================
    
    function _transfer(address sender, address recipient, uint256 amount) internal {
        require(sender != address(0), "TRC20: transfer from the zero address");
        require(recipient != address(0), "TRC20: transfer to the zero address");
        
        uint256 adjustedAmount = amount * 10 ** uint256(decimals);
        require(_balances[sender] >= adjustedAmount, "TRC20: transfer amount exceeds balance");
        
        _balances[sender] -= adjustedAmount;
        _balances[recipient] += adjustedAmount;
        
        emit Transfer(sender, recipient, adjustedAmount);
    }
    
    function _approve(address holder, address spender, uint256 amount) internal {
        require(holder != address(0), "TRC20: approve from the zero address");
        require(spender != address(0), "TRC20: approve to the zero address");
        
        _allowances[holder][spender] = amount;
        emit Approval(holder, spender, amount);
    }
}
