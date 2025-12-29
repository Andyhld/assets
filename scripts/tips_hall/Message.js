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
        descLab: cc.Label,

        contentScrollView: {
            default: null,
            type: cc.Node,
        },

        singleScrollView: {
            default: null,
            type: cc.Node,
        },

        singleContent: {
            default: null,
            type: cc.Node,
        },

        singleItem: {
            default: null,
            type: cc.Node,
        },

        qrNode: {
            default: null,
            type: cc.Node,
        },

        qrNode1: {
            default: null,
            type: cc.Node,
        },

        frames: {
            default: [],
            type: [cc.SpriteFrame],
        },
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad() {
        cc.utils.setNodeWinSize(this.node);
    },

    start() {
        this.onClick(null, "0");
    },

    onClick(event, customEventData) {
        if (event) {
            cc.vv.audioMgr.playButtonSound();
        }

        this.contentScrollView.active = false;
        this.singleScrollView.active = false;
        this.qrNode.active = false;
        this.descLab.string = "";
        if (customEventData == "1") {
            this.contentScrollView.active = true;
            // cc.connect.post('get_version', {}, function (res) {
            //     this.descLab.string = res;
            // }.bind(this));
            this.descLab.string = "\n       1.0.0版本更新内容：\n" + "       1、游戏全新上线，好玩的来啦！\n";
        } else if (customEventData == "3") {
            this.singleScrollView.active = true;
            cc.connect.searchSystemMessage((list) => {
                this._list = list;
                this.freshList(list);
            });
        } else {
            this.contentScrollView.active = true;
            cc.connect.hallNotice(
                (msg) => {
                    this.descLab.string = msg;
                },
                (errmsg) => {
                    this.descLab.string = "\n       " + errmsg;
                }
            );
        }
    },

    freshList(list) {
        this.singleContent.children.forEach((el) => {
            el.active = false;
        });
        if (list == undefined || list.length == 0) {
            return;
        }

        for (let i = 0; i < list.length; i++) {
            let obj = list[i];
            let item = this.singleContent.getChildByName("item" + i);
            if (!item) {
                item = cc.instantiate(this.singleItem, i, "item" + i);
                this.singleContent.addChild(item, i, "item" + i);
            }
            item.active = true;

            // messageType =1 为微信零钱
            // messageType =2 为微信扫码
            // messageType =3 为支付宝扫码
            // messageType =4 为银联
            let message_type = obj.message_type;
            let iconNode = item.getChildByName("icon");
            iconNode.getComponent(cc.Sprite).spriteFrame = this.frames[message_type];

            let titleNode = item.getChildByName("title");
            titleNode.getComponent(cc.Label).string = obj.title;

            let contentNode = item.getChildByName("content");
            contentNode.getComponent(cc.Label).string = obj.content;

            let checkNode = item.getChildByName("check");
            let confirmNode = item.getChildByName("confirm");
            if (!!obj.attach_url) {
                checkNode.active = true;
                confirmNode.active = true;
                let is_confirm = obj.is_confirm;
                confirmNode.getComponent(cc.Label).string = is_confirm == 1 ? "已确认" : "未确认";
            } else {
                checkNode.active = false;
                confirmNode.active = false;
            }

            checkNode.getComponent(cc.Button).clickEvents[0].customEventData = i.toString();

            let time = item.getChildByName('time');
            let timestr = obj.update_time.replace('T', ' ');
            timestr = timestr.substr(0, 16);
            time.getComponent(cc.Label).string = timestr;
        }
    },

    onCheckBtnPressed(event, customEventData) {
        cc.vv.audioMgr.playButtonSound();
        this.qrNode.active = true;
        this.singleScrollView.active = false;
        let idx = parseInt(customEventData);
        let obj = this._list[idx];
        this.setQRPic(obj.attach_url);
    },

    setQRPic(url) {
        this._url = url;
        let qrcode = new QRCode(-1, QRErrorCorrectLevel.H);
        qrcode.addData(url);
        qrcode.make();

        let ctx = this.qrNode1.getComponent(cc.Graphics);
        ctx.clear();
        ctx.fillColor = cc.Color.BLACK;
        // compute tileW/tileH based on node width and height
        let tileW = this.qrNode1.width / qrcode.getModuleCount();
        let tileH = this.qrNode1.height / qrcode.getModuleCount();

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
    },

    onBackBtnPressed(event, customEventData) {
        cc.vv.audioMgr.playButtonSound();
        this.qrNode.active = false;
        this.singleScrollView.active = true;
    },

    oncloseBtnPressed() {
        cc.vv.audioMgr.playButtonSound();
        this.node.active = false;
    },
    // update (dt) {},
});
