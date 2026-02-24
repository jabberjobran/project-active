const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("USDT_TRON_STANDARD Contract", function () {
  let USDT;
  let usdt;
  let owner;
  let addr1;
  let addr2;
  let initialSupply = 1000000; // 1,000,000 USDT

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();
    
    USDT = await ethers.getContractFactory("USDT_TRON_STANDARD");
    usdt = await USDT.deploy(initialSupply);
    await usdt.deployed();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await usdt.owner()).to.equal(owner.address);
    });

    it("Should assign the total supply of tokens to the owner", async function () {
      const ownerBalance = await usdt.balanceOf(owner.address);
      const totalSupply = await usdt.totalSupply();
      expect(ownerBalance).to.equal(totalSupply);
    });

    it("Should set correct token metadata", async function () {
      expect(await usdt.name()).to.equal("Tether USD");
      expect(await usdt.symbol()).to.equal("USDT");
      expect(await usdt.decimals()).to.equal(6);
    });
  });

  describe("Transactions", function () {
    it("Should transfer tokens between accounts", async function () {
      // Transfer 50 USDT from owner to addr1
      await usdt.transfer(addr1.address, 50);
      const addr1Balance = await usdt.balanceOf(addr1.address);
      expect(addr1Balance).to.equal(50 * 10 ** 6);

      // Transfer 20 USDT from addr1 to addr2
      await usdt.connect(addr1).transfer(addr2.address, 20);
      const addr2Balance = await usdt.balanceOf(addr2.address);
      expect(addr2Balance).to.equal(20 * 10 ** 6);
    });

    it("Should fail if sender doesn't have enough tokens", async function () {
      const initialOwnerBalance = await usdt.balanceOf(owner.address);
      
      // Try to send 1 token from addr1 (0 tokens) to owner
      await expect(
        usdt.connect(addr1).transfer(owner.address, 1)
      ).to.be.revertedWith("TRC20: transfer amount exceeds balance");

      // Owner balance shouldn't have changed
      expect(await usdt.balanceOf(owner.address)).to.equal(initialOwnerBalance);
    });

    it("Should update balances after transfers", async function () {
      const initialOwnerBalance = await usdt.balanceOf(owner.address);

      // Transfer 100 USDT from owner to addr1
      await usdt.transfer(addr1.address, 100);

      // Transfer 50 USDT from owner to addr2
      await usdt.transfer(addr2.address, 50);

      const finalOwnerBalance = await usdt.balanceOf(owner.address);
      expect(finalOwnerBalance).to.equal(initialOwnerBalance - (150 * 10 ** 6));

      const addr1Balance = await usdt.balanceOf(addr1.address);
      expect(addr1Balance).to.equal(100 * 10 ** 6);

      const addr2Balance = await usdt.balanceOf(addr2.address);
      expect(addr2Balance).to.equal(50 * 10 ** 6);
    });
  });

  describe("Approval and Allowance", function () {
    it("Should approve tokens for delegated transfer", async function () {
      await usdt.approve(addr1.address, 100);
      const allowance = await usdt.allowance(owner.address, addr1.address);
      expect(allowance).to.equal(100 * 10 ** 6);
    });

    it("Should transferFrom with allowance", async function () {
      await usdt.approve(addr1.address, 100);
      
      await usdt.connect(addr1).transferFrom(
        owner.address,
        addr2.address,
        50
      );

      const ownerBalance = await usdt.balanceOf(owner.address);
      const addr2Balance = await usdt.balanceOf(addr2.address);
      const allowance = await usdt.allowance(owner.address, addr1.address);

      expect(addr2Balance).to.equal(50 * 10 ** 6);
      expect(allowance).to.equal(50 * 10 ** 6);
    });

    it("Should fail transferFrom without allowance", async function () {
      await expect(
        usdt.connect(addr1).transferFrom(owner.address, addr2.address, 50)
      ).to.be.revertedWith("TRC20: transfer amount exceeds allowance");
    });

    it("Should increase and decrease allowance", async function () {
      await usdt.approve(addr1.address, 100);
      
      await usdt.increaseAllowance(addr1.address, 50);
      let allowance = await usdt.allowance(owner.address, addr1.address);
      expect(allowance).to.equal(150 * 10 ** 6);

      await usdt.decreaseAllowance(addr1.address, 75);
      allowance = await usdt.allowance(owner.address, addr1.address);
      expect(allowance).to.equal(75 * 10 ** 6);
    });
  });

  describe("Minting and Burning", function () {
    it("Should mint new tokens by owner", async function () {
      const initialSupply = await usdt.totalSupply();
      
      await usdt.mint(addr1.address, 500);
      
      const newSupply = await usdt.totalSupply();
      const addr1Balance = await usdt.balanceOf(addr1.address);
      
      expect(newSupply).to.equal(initialSupply + (500 * 10 ** 6));
      expect(addr1Balance).to.equal(500 * 10 ** 6);
    });

    it("Should not mint by non-owner", async function () {
      await expect(
        usdt.connect(addr1).mint(addr2.address, 100)
      ).to.be.revertedWith("Only owner can call this function");
    });

    it("Should burn tokens", async function () {
      await usdt.transfer(addr1.address, 200);
      
      const initialSupply = await usdt.totalSupply();
      const initialBalance = await usdt.balanceOf(addr1.address);
      
      await usdt.connect(addr1).burn(100);
      
      const newSupply = await usdt.totalSupply();
      const newBalance = await usdt.balanceOf(addr1.address);
      
      expect(newSupply).to.equal(initialSupply - (100 * 10 ** 6));
      expect(newBalance).to.equal(initialBalance - (100 * 10 ** 6));
    });
  });

  describe("Ownership", function () {
    it("Should transfer ownership", async function () {
      await usdt.transferOwnership(addr1.address);
      expect(await usdt.owner()).to.equal(addr1.address);
    });

    it("Should not transfer ownership by non-owner", async function () {
      await expect(
        usdt.connect(addr1).transferOwnership(addr2.address)
      ).to.be.revertedWith("Only owner can call this function");
    });
  });
});
