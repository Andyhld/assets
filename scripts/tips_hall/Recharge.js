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
        leftContent: {
            default: null,
            type: cc.Node,
        },

        leftItemNode: {
            default: null,
            type: cc.Node,
        },

        leftRengongNode: {
            default: null,
            type: cc.Node,
        },

        itemContent: {
            default: null,
            type: cc.Node,
        },

        itemNode: {
            default: null,
            type: cc.Node,
        },

        scoreLab1: {
            default: null,
            type: cc.Label,
        },

        scoreLab2: {
            default: null,
            type: cc.Label,
        },

        rechargeLab: {
            default: null,
            type: cc.Label,
        },

        priceNode: {
            default: null,
            type: cc.Node,
        },

        rengongNode: {
            default: null,
            type: cc.Node,
        },
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad: function () {
        cc.utils.setNodeWinSize(this.node);
        this._items = [this.itemNode];
        this._leftItems = [this.leftItemNode];
        this._propId = 0;
    },

    onClose: function (event) {
        if (!!event) {
            cc.vv.audioMgr.playButtonSound();
        }

        this.node.active = false;
        if (this._cb) {
            this._cb();
        }
    },

    onEnable() {},

    open(cb, buyid) {
        this._cb = cb;
        this._buyid = buyid;
        this._buyCount = 0;

        this._props = [];
        this._channel_ids = [];

        this._items.forEach(function (n) {
            n.active = false;
        });

        this._leftItems.forEach((el) => {
            el.getComponent(cc.Toggle).isChecked = false;
            el.active = false;
        });
        this.leftRengongNode.zIndex = 99;
        this.leftRengongNode.active = false;

        this.setScoreStr();

        // this._channel_id = 1;
        // this.leftContent.children.forEach((n, idx) => {
        //     n.getComponent(cc.Toggle).isChecked = idx == 0;
        // });
        this.updateList();
    },

    /**
     * 更新分数
     */
    setScoreStr() {
        this.scoreLab1.string = cc.utils.getScoreStr();
        this.scoreLab2.string = cc.utils.getScoreStr();
    },

    /***
     * 点击用户图像
     */
    onUserInfoPressed() {
        cc.vv.audioMgr.playButtonSound();
        cc.utils.openMyInfo();
    },

    updateList() {
        cc.connect.rechargeProp((list) => {
            // this._props = list;
            this._props = list.sort((a, b)=> {
                if (a.sort == b.sort) return a.price - b.price;
                return b.sort - a.sort;
            });
            this.leftRengongNode.active = true;
            if (list.length == 0) {
                this.leftRengongNode.getComponent(cc.Toggle).isChecked = true;
            } else {
                this.leftRengongNode.getComponent(cc.Toggle).isChecked = false;
                list.forEach((el) => {
                    if (this._channel_ids.find((e) => e.id == el.channel_id)) return;
                    this._channel_ids.push({ id: el.channel_id, title: el.title || el.channel_id });
                });
                this.checkLeftItems();
            }
        });
    },

    checkLeftItems() {
        for (let i = 0; i < this._channel_ids.length; i++) {
            let item = this._leftItems[i];
            if (!!item) {
            } else {
                item = cc.instantiate(this.leftItemNode);
                this.leftContent.addChild(item);
                this._leftItems.push(item);
            }

            item.active = true;
            let info = this._channel_ids[i];
            item.getChildByName("Background").getChildByName("Label1").getComponent(cc.Label).string = info.title;
            item.getChildByName("Background").getChildByName("Label2").getComponent(cc.Label).string = info.title;
            item.getChildByName("checkmark").getChildByName("Label1").getComponent(cc.Label).string = info.title;
            item.getChildByName("checkmark").getChildByName("Label2").getComponent(cc.Label).string = info.title;
            let clickEvents = item.getComponent(cc.Toggle).checkEvents;
            clickEvents[0].customEventData = info.id;

            if (i == 0) {
                item.getComponent(cc.Toggle).isChecked = true;
                this._channel_id = info.id;
                this.checkItems();
            } else {
                item.getComponent(cc.Toggle).isChecked = false;
            }
        }
    },

    checkItems() {
        this._items.forEach(function (n, idx) {
            n.getComponent(cc.Toggle).isChecked = idx == 0;
            n.active = false;
        });

        if (!!this._props) {
        } else {
            return;
        }
        let list = this._props.filter((obj) => {
            return obj.channel_id == this._channel_id;
        });

        for (let i = 0; i < list.length; i++) {
            let item = this._items[i];
            if (!!item) {
            } else {
                item = cc.instantiate(this.itemNode);
                this.itemContent.addChild(item);
                this._items.push(item);
            }

            item.active = true;
            let info = list[i];

            let clickEvents = item.getComponent(cc.Toggle).checkEvents;
            clickEvents[0].customEventData = info.id;

            let sLab = item.getChildByName("Label");
            sLab.getComponent(cc.Label).string = info.name;

            if (i == 0) this.checkChoosedRecharge(info.id);

            let tuijianLab = item.getChildByName("tuijianLab");
            if (tuijianLab) {
                tuijianLab.active = false;
                if (!!this._buyid) {
                    if (this._buyid == info.id) {
                        tuijianLab.active = true;
                    }
                }
            }
        }
    },

    onOpenTousu: function () {
        cc.vv.audioMgr.playButtonSound();
        cc.utils.openKefu();
    },

    onTogglePressed(event, data) {
        cc.vv.audioMgr.playButtonSound();
        this._channel_id = parseInt(data);
        if (this._channel_id == 30) {
            this.itemContent.active = false;
            this.priceNode.active = false;
            this.rengongNode.active = true;
        } else {
            this.itemContent.active = true;
            this.priceNode.active = true;
            this.rengongNode.active = false;
            this.checkItems();
        }
    },

    onItemBtnPressed(event, data) {
        let id = parseInt(data);
        this.checkChoosedRecharge(id);
    },

    checkChoosedRecharge(id) {
        this._propId = id;
        let prop = this._props.find((el) => el.id == id);
        let price = prop.price;
        this.rechargeLab.string = price;
    },

    onRechargeBtnPressed(event, data) {
        cc.vv.audioMgr.playButtonSound();
        if (this._channel_id == 30) {
            cc.utils.openKefu();
        } else {
            cc.utils.openLayoutWin();
            cc.connect.interface(
                "api/Transactions/jsapi",
                { propId: this._propId, channelId: this._channel_id },
                (res) => {
                    if (typeof res == "string") {
                        try {
                            res = JSON.parse(res);
                        } catch (error) {}
                    }

                    cc.sys.localStorage.setItem("cc_dm_orderSn", res.orderNo || "");
                    console.log("res = ", res);
                    if (res.url) {
                        cc.sys.openURL(res.url);
                    } else {
                        wxApi.wxPay(JSON.stringify(res));
                    }

                    this.onClose();
                },
                (errcode) => {
                    cc.utils.openErrorTips(errcode);
                }
            );
        }
    },

    // update (dt) {},
});
