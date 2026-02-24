// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract USDT_TRC20 {
    string public constant name = "Tether USD";
    string public constant symbol = "USDT";
    uint8 public constant decimals = 6;
    
    address public owner;
    
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed holder, address indexed spender, uint256 value);
    
    mapping(address => uint256) private _balances;
    mapping(address => mapping(address => uint256)) private _allowances;
    uint256 private _totalSupply;
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }
    
    constructor(uint256 initialSupply) {
        owner = msg.sender;
        _totalSupply = initialSupply * 10 ** uint256(decimals);
        _balances[owner] = _totalSupply;
        emit Transfer(address(0), owner, _totalSupply);
    }
    
    function totalSupply() public view returns (uint256) {
        return _totalSupply;
    }
    
    function balanceOf(address account) public view returns (uint256) {
        return _balances[account];
    }
    
    function transfer(address recipient, uint256 amount) public returns (bool) {
        _transfer(msg.sender, recipient, amount);
        return true;
    }
    
    function allowance(address holder, address spender) public view returns (uint256) {
        return _allowances[holder][spender];
    }
    
    function approve(address spender, uint256 amount) public returns (bool) {
        _approve(msg.sender, spender, amount);
        return true;
    }
    
    function transferFrom(address sender, address recipient, uint256 amount) public returns (bool) {
        _transfer(sender, recipient, amount);
        
        uint256 currentAllowance = _allowances[sender][msg.sender];
        require(currentAllowance >= amount, "Transfer amount exceeds allowance");
        _approve(sender, msg.sender, currentAllowance - amount);
        
        return true;
    }
    
    function mint(address account, uint256 amount) public onlyOwner {
        require(account != address(0), "Mint to zero address");
        
        uint256 mintAmount = amount * 10 ** uint256(decimals);
        _totalSupply += mintAmount;
        _balances[account] += mintAmount;
        
        emit Transfer(address(0), account, mintAmount);
    }
    
    function burn(uint256 amount) public {
        uint256 burnAmount = amount * 10 ** uint256(decimals);
        require(_balances[msg.sender] >= burnAmount, "Burn amount exceeds balance");
        
        _balances[msg.sender] -= burnAmount;
        _totalSupply -= burnAmount;
        
        emit Transfer(msg.sender, address(0), burnAmount);
    }
    
    function _transfer(address sender, address recipient, uint256 amount) internal {
        require(sender != address(0), "Transfer from zero address");
        require(recipient != address(0), "Transfer to zero address");
        
        uint256 scaledAmount = amount * 10 ** uint256(decimals);
        require(_balances[sender] >= scaledAmount, "Transfer amount exceeds balance");
        
        _balances[sender] -= scaledAmount;
        _balances[recipient] += scaledAmount;
        
        emit Transfer(sender, recipient, scaledAmount);
    }
    
    function _approve(address holder, address spender, uint256 amount) internal {
        require(holder != address(0), "Approve from zero address");
        require(spender != address(0), "Approve to zero address");
        
        _allowances[holder][spender] = amount;
        emit Approval(holder, spender, amount);
    }
}
