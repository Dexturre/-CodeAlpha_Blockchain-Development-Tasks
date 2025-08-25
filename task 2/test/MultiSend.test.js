const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MultiSend Contract", function () {
  let MultiSend;
  let multiSend;
  let owner;
  let recipient1;
  let recipient2;
  let recipient3;
  let recipients;

  beforeEach(async function () {
    // Get signers
    [owner, recipient1, recipient2, recipient3] = await ethers.getSigners();
    
    recipients = [recipient1.address, recipient2.address, recipient3.address];
    
    // Deploy contract
    MultiSend = await ethers.getContractFactory("MultiSend");
    multiSend = await MultiSend.deploy();
    await multiSend.deployed();
  });

  describe("Deployment", function () {
    it("Should deploy successfully", async function () {
      expect(await multiSend.deployed()).to.not.be.null;
    });

    it("Should have zero balance initially", async function () {
      expect(await multiSend.getContractBalance()).to.equal(0);
    });
  });

  describe("sendEther function", function () {
    it("Should distribute Ether equally to all recipients", async function () {
      const amountToSend = ethers.utils.parseEther("1.0");
      const amountPerRecipient = amountToSend.div(recipients.length);
      
      // Get initial balances
      const initialBalance1 = await recipient1.getBalance();
      const initialBalance2 = await recipient2.getBalance();
      const initialBalance3 = await recipient3.getBalance();
      
      // Send Ether
      await expect(multiSend.sendEther(recipients, { value: amountToSend }))
        .to.emit(multiSend, "EtherDistributed")
        .withArgs(owner.address, amountToSend, recipients.length);
      
      // Check recipient balances increased
      expect(await recipient1.getBalance()).to.equal(initialBalance1.add(amountPerRecipient));
      expect(await recipient2.getBalance()).to.equal(initialBalance2.add(amountPerRecipient));
      expect(await recipient3.getBalance()).to.equal(initialBalance3.add(amountPerRecipient));
      
      // Contract should have zero balance after distribution
      expect(await multiSend.getContractBalance()).to.equal(0);
    });

    it("Should handle division rounding and return remaining wei", async function () {
      const amountToSend = ethers.utils.parseEther("1.1"); // 1.1 ETH to 3 recipients
      const amountPerRecipient = amountToSend.div(recipients.length);
      const expectedRemaining = amountToSend.sub(amountPerRecipient.mul(recipients.length));
      
      const initialOwnerBalance = await owner.getBalance();
      
      // Send Ether and capture gas cost
      const tx = await multiSend.sendEther(recipients, { value: amountToSend });
      const receipt = await tx.wait();
      const gasCost = receipt.gasUsed.mul(receipt.effectiveGasPrice);
      
      // Check that remaining wei was effectively returned
      const finalOwnerBalance = await owner.getBalance();
      const expectedFinalBalance = initialOwnerBalance.sub(amountToSend).sub(gasCost).add(expectedRemaining);
      
      expect(finalOwnerBalance).to.be.closeTo(expectedFinalBalance, ethers.utils.parseEther("0.001"));
    });

    it("Should revert when sending zero Ether", async function () {
      await expect(multiSend.sendEther(recipients, { value: 0 }))
        .to.be.revertedWith("MultiSend: Must send some Ether");
    });

    it("Should revert when no recipients provided", async function () {
      await expect(multiSend.sendEther([], { value: ethers.utils.parseEther("1.0") }))
        .to.be.revertedWith("MultiSend: Must provide at least one recipient");
    });

    it("Should revert when amount per recipient is zero", async function () {
      await expect(multiSend.sendEther(recipients, { value: 2 })) // 2 wei to 3 recipients = 0 wei each
        .to.be.revertedWith("MultiSend: Amount per recipient must be greater than 0");
    });

    it("Should revert when recipient address is zero", async function () {
      const invalidRecipients = [recipient1.address, ethers.constants.AddressZero, recipient2.address];
      
      await expect(multiSend.sendEther(invalidRecipients, { value: ethers.utils.parseEther("1.0") }))
        .to.be.revertedWith("MultiSend: Invalid recipient address");
    });

    it("Should emit EtherSent events for each recipient", async function () {
      const amountToSend = ethers.utils.parseEther("1.0");
      const amountPerRecipient = amountToSend.div(recipients.length);
      
      const tx = await multiSend.sendEther(recipients, { value: amountToSend });
      const receipt = await tx.wait();
      
      // Check that EtherSent events were emitted for each recipient
      const etherSentEvents = receipt.events.filter(event => event.event === "EtherSent");
      expect(etherSentEvents.length).to.equal(recipients.length);
      
      for (let i = 0; i < recipients.length; i++) {
        expect(etherSentEvents[i].args.recipient).to.equal(recipients[i]);
        expect(etherSentEvents[i].args.amount).to.equal(amountPerRecipient);
      }
    });
  });

  describe("getContractBalance function", function () {
    it("Should return correct contract balance", async function () {
      // Send some Ether directly to contract (not through sendEther)
      const directDeposit = ethers.utils.parseEther("0.5");
      await owner.sendTransaction({
        to: multiSend.address,
        value: directDeposit
      });
      
      expect(await multiSend.getContractBalance()).to.equal(directDeposit);
    });
  });
});
