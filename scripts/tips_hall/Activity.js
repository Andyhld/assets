// Learn cc.Class:
//  - [Chinese] http://docs.cocos.com/creator/manual/zh/scripting/class.html
//  - [English] http://www.cocos2d-x.org/docs/creator/en/scripting/class.html
// Learn Attribute:
//  - [Chinese] http://docs.cocos.com/creator/manual/zh/scripting/reference/attributes.html
//  - [English] http://www.cocos2d-x.org/docs/creator/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - [Chinese] http://docs.cocos.com/creator/manual/zh/scripting/life-cycle-callbacks.html
//  - [English] http://www.cocos2d-x.org/docs/creator/en/scripting/life-cycle-callbacks.html

cc.Class({
    extends: cc.Component,

    properties: {
        mobileNode: {
            default: null,
            type: cc.Node,
        },

        mobileRewardBtn: {
            default: null,
            type: cc.Node,
        },

        mobileRewardNot: {
            default: null,
            type: cc.Node,
        },

        qrNode: {
            default: null,
            type: cc.Node,
        },

        qrRewardBtn: {
            default: null,
            type: cc.Node,
        },

        qrRewardNot: {
            default: null,
            type: cc.Node,
        },

        taskNode: {
            default: null,
            type: cc.Node,
        },

        nameInput: {
            default: null,
            type: cc.EditBox,
        },

        mobileInput: {
            default: null,
            type: cc.EditBox,
        },

        codeInput: {
            default: null,
            type: cc.EditBox,
        },

        codeBtn: {
            default: null,
            type: cc.Button,
        },

        qrWxNotips: {
            default: null,
            type: cc.Node,
        },

        qrWxMa: {
            default: null,
            type: cc.Node,
        },

        qrZfbNotips: {
            default: null,
            type: cc.Node,
        },

        qrZfbMa: {
            default: null,
            type: cc.Node,
        },

        leftContent: {
            default: null,
            type: cc.Node,
        },

        leftItem: {
            default: null,
            type: cc.Node,
        },

        taskContent: {
            default: null,
            type: cc.Node,
        },

        taskItem: {
            default: null,
            type: cc.Node,
        },
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad() {
        cc.utils.setNodeWinSize(this.node);
        this.leftItems = [];
        this.wxUrl = "";
        this.aliUrl = "";
    },

    start() {},

    open() {
        this.leftItems.forEach((el) => (active = false));
        this.getActivities();
        this.freshMobileBtn();
    },

    onClickMobile(event, customEventData) {
        if (event) {
            cc.vv.audioMgr.playButtonSound();
        }

        this.mobileNode.active = true;
        this.qrNode.active = false;
        this.taskNode.active = false;

        this.taskName = "";
        this.freshMobileBtn();
    },

    freshMobileBtn() {
        this.mobileRewardBtn.active = false;
        this.mobileRewardNot.active = false;
        cc.connect.getUserBindingCliam((res) => {
            console.log("res = ", res);
            if (res == 2) {
                this.mobileRewardNot.active = true;
            } else {
                this.mobileRewardBtn.active = true;
                if (res == 1) {
                    this.mobileRewardBtn.getComponent(cc.Button).interactable = true;
                } else {
                    this.mobileRewardBtn.getComponent(cc.Button).interactable = false;
                }
            }
        });
    },

    onClickQr(event, customEventData) {
        if (event) {
            cc.vv.audioMgr.playButtonSound();
        }

        this.mobileNode.active = false;
        this.qrNode.active = true;
        this.taskNode.active = false;

        this.taskName = "";
        this.checkQR();
        this.freshQrBtn();
    },

    freshQrBtn() {
        this.qrRewardBtn.active = false;
        this.qrRewardNot.active = false;
        cc.connect.getUserUploadCliam((res) => {
            console.log("res = ", res);
            if (res == 2) {
                this.qrRewardNot.active = true;
            } else {
                this.qrRewardBtn.active = true;
                if (res == 1) {
                    this.qrRewardBtn.getComponent(cc.Button).interactable = true;
                } else {
                    this.qrRewardBtn.getComponent(cc.Button).interactable = false;
                }
            }
        });
    },

    onClickTask(event, customEventData) {
        if (event) {
            cc.vv.audioMgr.playButtonSound();
        }

        this.mobileNode.active = false;
        this.qrNode.active = false;
        this.taskNode.active = true;

        this.taskName = customEventData;
        this.freshTaskNodes();
    },

    freshTaskNodes() {
        let obj = this.list.find((el) => el.name == this.taskName);
        if (!obj) return;
        let topNode = this.taskNode.getChildByName("top");
        let topSpr = topNode.getChildByName("spr");
        topSpr.getComponent("superSprite").loadUrl(obj.icon);
        let topTitle = topNode.getChildByName("title");
        topTitle.getComponent(cc.Label).string = obj.name;
        topTitle.getChildByName("lab").getComponent(cc.Label).string = obj.name;
        let topTips = topNode.getChildByName("tips");
        let start_time = obj.start_time.split(".")[0].replace("T", " ");
        let end_time = obj.end_time.split(".")[0].replace("T", " ");
        let description = "活动时间：" + start_time + "至" + end_time;
        topTips.getComponent(cc.Label).string = description; //obj.description;
        topTips.getChildByName("lab").getComponent(cc.Label).string = description; //obj.description;

        let contentNode = this.taskContent;
        contentNode.children.forEach((el) => (el.active = false));
        let tasks = obj.tasks;
        for (let i = 0; i < tasks.length; i++) {
            const task = tasks[i];
            let item = contentNode.getChildByName("item" + i);
            if (!item) {
                item = cc.instantiate(this.taskItem);
                contentNode.addChild(item, i, "item" + i);
            }

            item.active = true;
            let numStr = cc.utils.getScoreStr(task.reward_amount);
            item.getChildByName("num").getComponent(cc.Label).string = numStr;
            item.getChildByName("num").getChildByName("lab").getComponent(cc.Label).string = numStr;
            item.getChildByName("tips").getComponent(cc.Label).string = task.name;
            item.getChildByName("tips").getChildByName("lab").getComponent(cc.Label).string = task.name;

            let progressNode = item.getChildByName("progress");
            let progressNum = progressNode.getChildByName("num");
            let progress = task.progress || 0;
            progressNum.getComponent(cc.Label).string = progress + "/" + task.target;
            progressNum.getChildByName("lab").getComponent(cc.Label).string = progress + "/" + task.target;

            progressNode.getComponent(cc.ProgressBar).progress = progress / task.target;

            let rewardNot = item.getChildByName("reward_not");

            let rewardBtn = item.getChildByName("reward_btn");
            let clickEvents = rewardBtn.getComponent(cc.Button).clickEvents;
            clickEvents[0].customEventData = task.id.toString();

            if (task.isCompleted) {
                rewardNot.active = false;
                rewardBtn.active = true;
                if (task.isRewardReceived) {
                    rewardBtn.getComponent(cc.Button).interactable = false;
                } else {
                    rewardBtn.getComponent(cc.Button).interactable = true;
                }
            } else {
                rewardBtn.active = false;
                rewardNot.active = true;
            }
        }
    },

    clickGetReward(event, customEventData) {
        if (event) {
            cc.vv.audioMgr.playButtonSound();
        }

        let taskId = parseInt(customEventData);
        cc.connect.taskRewardCliam(taskId, (res) => {
            this.getActivities();
        });
    },

    getActivities() {
        cc.connect.getActivities((res) => {
            this.freshLeftleftItems(res);
        });
    },

    freshLeftleftItems(list) {
        this.list = list;
        for (let i = 0; i < list.length; i++) {
            let el = list[i];
            let name = el.name;
            let childName = "item" + (i + 2);
            let item = this.leftContent.getChildByName(childName);
            if (!item) {
                item = cc.instantiate(this.leftItem);
                this.leftContent.addChild(item, i + 2, childName);
                this.leftItems.push(item);
            }

            item.active = true;
            item.getChildByName("Background").getChildByName("lab1").getComponent(cc.Label).string = name;
            item.getChildByName("Background").getChildByName("lab2").getComponent(cc.Label).string = name;
            item.getChildByName("checkmark").getChildByName("lab1").getComponent(cc.Label).string = name;
            item.getChildByName("checkmark").getChildByName("lab2").getComponent(cc.Label).string = name;

            let clickEvents = item.getComponent(cc.Toggle).checkEvents;
            clickEvents[0].customEventData = name;
        }
    },

    oncloseBtnPressed() {
        cc.vv.audioMgr.playButtonSound();
        this.node.active = false;
    },
    // update (dt) {},

    checkMobile() {
        if (!!cc.dm.user.mobile) {
            this.mobileInput.string = cc.dm.user.mobile;
        }

        if (!!cc.dm.user.paymentName) {
            this.nameInput.string = cc.dm.user.paymentName;
        }
    },

    onMobileBindPressed() {
        cc.vv.audioMgr.playButtonSound();
        // cc.utils.openWeakTips('敬请期待');
        if (!!this.mobileInput.string) {
        } else {
            cc.utils.openWeakTips("请输入正确的手机号码");
            return;
        }

        if (!!this.codeInput.string) {
        } else {
            cc.utils.openWeakTips("请输入正确的验证码");
            return;
        }

        let self = this;
        cc.connect.bindMobile(this.nameInput.string, this.mobileInput.string, this.codeInput.string, function (res) {
            self.checkMobile();
        });
    },

    onCodeBtnPressed(event) {
        cc.vv.audioMgr.playButtonSound();
        // cc.utils.openWeakTips('敬请期待');
        if (!!this.mobileInput.string) {
        } else {
            cc.utils.openWeakTips("请输入正确的手机号码");
            return;
        }

        this.codeBtn.interactable = false;
        this._time = 60;
        if (!!this._checkTimeout) {
            clearTimeout(this._checkTimeout);
        }

        this.checkTime();
        cc.connect.sendVerifyCode(this.mobileInput.string);
    },

    checkTime() {
        let lab1 = this.codeBtn.node.getChildByName("title");
        let lab2 = lab1.getChildByName("lab");

        let str = "";
        this._time -= 1;
        if (this._time <= 0) {
            str = "获取\n验证码";
            this.codeBtn.interactable = true;
        } else {
            str = this._time + "s";
            this._checkTimeout = setTimeout(() => {
                this.checkTime();
            }, 1000);
        }

        lab1.getComponent(cc.Label).string = str;
        lab2.getComponent(cc.Label).string = str;
    },

    onMobileRewardBtnPressed() {
        cc.vv.audioMgr.playButtonSound();
        cc.connect.claimScore((res) => {
            this.freshMobileBtn();
        });
    },

    checkQR() {
        // this.freshWx("wxp://");
        // this.freshAli("HTTPS://QR.ALIPAY.COM/");
        this.freshWx("");
        this.freshAli("");
        cc.connect.getUserPaymentCodes((res) => {
            if (Array.isArray(res)) {
                for (let i = 0; i < res.length; i++) {
                    let url = res[i].paymenturl;
                    let isAli = url.indexOf("HTTPS://QR.ALIPAY.COM/") > -1 || url.indexOf("https://qr.alipay.com/") > -1;
                    let isWx = url.indexOf("wxp://") > -1 || url.indexOf("payapp.weixin.qq.com") > -1;
                    if (isAli) this.freshAli(url);
                    if (isWx) this.freshWx(url);
                }
            }
        });
    },

    freshWx(url) {
        this.wxUrl = url;
        if (!!url) {
            this.qrWxNotips.active = false;
            this.scheduleOnce(function () {
                let qrcode = new QRCode(-1, QRErrorCorrectLevel.M);
                qrcode.addData(url);
                qrcode.make();
                let ctx = this.qrWxMa.getComponent(cc.Graphics);
                ctx.clear();
                ctx.fillColor = cc.hexToColor("#3CAF36");
                // compute tileW/tileH based on node width and height
                let tileW = this.qrWxMa.width / qrcode.getModuleCount();
                let tileH = this.qrWxMa.height / qrcode.getModuleCount();

                // draw in the Graphics
                for (let row = 0; row < qrcode.getModuleCount(); row++) {
                    for (let col = 0; col < qrcode.getModuleCount(); col++) {
                        if (qrcode.isDark(row, col)) {
                            let w = Math.ceil((col + 1) * tileW) - Math.floor(col * tileW);
                            let h = Math.ceil((row + 1) * tileW) - Math.floor(row * tileW);
                            ctx.rect(Math.round(col * tileW), Math.round(row * tileH), w, h);
                            ctx.fill();
                        }
                    }
                }
            }, 0.3);
        } else {
            this.qrWxNotips.active = true;
        }
    },

    freshAli(url) {
        if (!!url) {
            this.qrZfbNotips.active = false;
            this.scheduleOnce(function () {
                let qrcode = new QRCode(-1, QRErrorCorrectLevel.M);
                qrcode.addData(url);
                qrcode.make();
                let ctx = this.qrZfbMa.getComponent(cc.Graphics);
                ctx.clear();
                ctx.fillColor = cc.hexToColor("#00A0E9");
                // compute tileW/tileH based on node width and height
                let tileW = this.qrZfbMa.width / qrcode.getModuleCount();
                let tileH = this.qrZfbMa.height / qrcode.getModuleCount();

                // draw in the Graphics
                for (let row = 0; row < qrcode.getModuleCount(); row++) {
                    for (let col = 0; col < qrcode.getModuleCount(); col++) {
                        if (qrcode.isDark(row, col)) {
                            let w = Math.ceil((col + 1) * tileW) - Math.floor(col * tileW);
                            let h = Math.ceil((row + 1) * tileW) - Math.floor(row * tileW);
                            ctx.rect(Math.round(col * tileW), Math.round(row * tileH), w, h);
                            ctx.fill();
                        }
                    }
                }
            }, 0.3);
        } else {
            this.qrZfbNotips.active = true;
        }
    },

    onUpBtnPressed(event, data) {
        cc.vv.audioMgr.playButtonSound();
        let url = data == "0" ? this.wxUrl : this.aliUrl;
        let self = this;
        cc.utils.openUpPayQRCode(url, this.nameInput.string || "未填写", 1, () => {
            self.checkQR();
        });
    },

    onQrRewardBtnPressed() {
        cc.vv.audioMgr.playButtonSound();
        cc.connect.uploadClaimScore((res) => {
            this.freshQrBtn();
        });
    },
});
