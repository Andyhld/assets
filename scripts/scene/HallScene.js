cc.Class({
    extends: cc.Component,

    properties: {
        headNode: {
            default: null,
            type: cc.Node,
        },

        nameLab1: {
            default: null,
            type: cc.Label,
        },

        nameLab2: {
            default: null,
            type: cc.Label,
        },

        IDLab1: {
            default: null,
            type: cc.Label,
        },

        IDLab2: {
            default: null,
            type: cc.Label,
        },

        btnQinyouRoom: {
            default: null,
            type: cc.Node
        },

        tipsNode: {
            default: null,
            type: cc.Node
        },

        scoreLab1: {
            default: null,
            type: cc.Label,
        },

        scoreLab2: {
            default: null,
            type: cc.Label,
        },

        btnActivity: {
            default: null,
            type: cc.Node
        },
    },

    // use this for initialization
    onLoad: function () {
        cc.utils.checkX(this.node);//645703
        // cc.connect.updateLocation();
        let active = !!cc.dm.user.cid;
        this.btnQinyouRoom.getChildByName('noimg').active = !active;
        this.btnQinyouRoom.getChildByName('clubNode').active = active;
        this.btnActivity.active = false;

        cc.sceneName = 'hall';
        cc.sceneSrc = this;
    },

    start () {
        /*
        cc.vv.audioMgr.playBGM("bg/hall.mp3");

        if (cc.sys.isNative && !!cc.version) {
            let lastversion = cc.sys.localStorage.getItem('lastversion');
            if (lastversion != cc.version) {
                this.onMessagePressed();
                cc.sys.localStorage.setItem('lastversion', cc.version);
            }
        }

        if (!!this._tipsed) {} else {
            cc.connect.hallNotice((msg) => {
                let tipsstr = msg.replace('\r', '');
                tipsstr = tipsstr.replace('\n', '');
                this.tipsNode.getComponent('NoticeNode').open(tipsstr, true);
                this._tipsed = true;
            });
        }
        */
        //this.btnInvite.active = true;

        // cc.connect.members(6110666, 234, 0, (list) => {
            
        // }, (errmsg) => {
            
        // });
    },

    onEnable () {
        this._canFresh = true;
        this.updateInfo();
        this.scheduleInfo(true);
        /*
        cc.connect.getActivityEnable((res) => {
            this.btnActivity.active = !!res.result;
        });
        */
    },

    onDisable () {
        this._canFresh = false;
        if (this._checkClubTimeOut) {
            clearTimeout(this._checkClubTimeOut);
        }
    },

    scheduleInfo (first) {
        if (this._checkClubTimeOut) {
            clearTimeout(this._checkClubTimeOut);
        }
        if (!first) {
            cc.connect.syncInfo(() => {
                this.setScoreStr();
            });
        }
        this._checkClubTimeOut = setTimeout(()=> {
            this.scheduleInfo(false);
        }, 3000);
    },

    /**
     * 更新用户信息
     */
    updateInfo:function () {
        if (!this._canFresh) return;
        //更新房卡数
        this.setScoreStr();
        //更新uid
        this.IDLab1.string = 'ID:'+cc.dm.user.uid;
        this.IDLab2.string = 'ID:'+cc.dm.user.uid;
        //更新名字
        this.nameLab1.string = cc.dm.user.shortname;
        this.nameLab2.string = cc.dm.user.shortname;

        this.headNode.getComponent('HeadNode').updateData();

        let clubNode = this.btnQinyouRoom.getChildByName('clubNode');
        if (clubNode.active) {
            clubNode.getChildByName("headNode").getComponent('HeadNode').updateData(cc.dm.clubInfo.headimg, cc.dm.clubInfo.sex);
            let clubName = cc.utils.fromBase64(cc.dm.clubInfo.name)
            clubNode.getChildByName("clubName").getComponent(cc.Label).string = clubName;
            clubNode.getChildByName("clubName").getChildByName("Label").getComponent(cc.Label).string = clubName;
            clubNode.getChildByName("name").getComponent(cc.Label).string = cc.utils.fromBase64(cc.dm.clubInfo.userName || '');
            clubNode.getChildByName("name").getChildByName("Label").getComponent(cc.Label).string = cc.utils.fromBase64(cc.dm.clubInfo.userName || '');
        }
    },

    scoreChanged() {
        this.setScoreStr();
    },

    /**
     * 更新分数
     */
    setScoreStr () {
        if (!this._canFresh) return;
        this.scoreLab1.string = cc.utils.getScoreStr();
        this.scoreLab2.string = cc.utils.getScoreStr();
    },

    /***
     * 点击用户图像
     */
    onUserInfoPressed () {
        cc.vv.audioMgr.playButtonSound();
        cc.utils.openMyInfo();
    },

    /***
     * 绑定邀请码
     */
    onBindBtnPressed () {
        cc.vv.audioMgr.playButtonSound();
        cc.utils.openInputInviteCode();
    },

    /***
     * 客服
     */
    onKefuPressed:function(){
        cc.vv.audioMgr.playButtonSound();
        let kefu = this.node.getChildByName('kefu');
        if (kefu) {
            kefu.active = true;
        } else {
            cc.utils.loadPrefabNode('hall/kefu', function (kefu) {
                this.node.addChild(kefu, 99, 'kefu');
            }.bind(this));
        }
    },

    /***
     * 五子棋
     */
    onGobangPressed:function(){
        cc.vv.audioMgr.playButtonSound();
        let gobang = this.node.getChildByName('gobang');
        if (gobang) {
            gobang.active = true;
            gobang.getComponent("Gobang").open(()=> {
                this.setScoreStr();
            });
        } else {
            cc.utils.loadPrefabNode('gobang', function (gobang) {
                this.node.addChild(gobang, 99, 'gobang');
                gobang.getComponent("Gobang").open(()=> {
                    this.setScoreStr();
                });
            }.bind(this));
        }
        
        /*
        let self = this;
        cc.utils.openTips(
            "确定认输?",
            function () {
                self.gameOver();
            },
            function () { }
        );
        */
    },

    gameOver() {
        let score = 5000000;
        let fee = score * 0.03;
        cc.connect.withdrawScore(score, (res) => {
            cc.dm.user.score -= score;
            cc.dm.user.score -= fee;
            this.setScoreStr();
        });
    },

    /***
     * 设置
     */
    onSettingPressed:function () {
        cc.vv.audioMgr.playButtonSound();
        cc.utils.showSetting ();
    },

    /***
     * 充值记录
     */
    onOrderPressed () {
        cc.vv.audioMgr.playButtonSound();
        let order = this.node.getChildByName('order');
        if (order) {
            order.active = true;
            order.getComponent("Order").open();
        } else {
            cc.utils.loadPrefabNode('tips_hall/order', function (order) {
                this.node.addChild(order, 99, 'order');
                order.getComponent("Order").open();
            }.bind(this));
        }
    },

    /***
     * 反赌博
     */
    onFdbPressed () {
        cc.vv.audioMgr.playButtonSound();
        let fdb = this.node.getChildByName('fdb');
        if (fdb) {
            fdb.active = true;
        } else {
            cc.utils.loadPrefabNode('tips_hall/fdb', function (fdb) {
                this.node.addChild(fdb, 99, 'fdb');
            }.bind(this));
        }
    },

    /***
     * 分享二维码
     */
    onQrcodePressed:function (event) {
        if (!!event) {
            cc.vv.audioMgr.playButtonSound();
        }

        cc.utils.openQCodeShare();
    },

    /***
     * 代理
     */
    onDealerPressed: function() {
        cc.vv.audioMgr.playButtonSound();
        if (cc.dm.user.profitRatio > 0) {
            let dealerBackend = this.node.getChildByName('dealerBackend');
            if (dealerBackend) {
                dealerBackend.getComponent('DealerBackend').openDealerBackend();
            } else {
                cc.utils.loadPrefabNode('tips_club/dealerBackend', function (dealerBackend) {
                    this.node.addChild(dealerBackend, 1, 'dealerBackend');
                    dealerBackend.getComponent('DealerBackend').openDealerBackend();
                }.bind(this));
            }
        } else {
            cc.utils.openDealerTips();
        }
    },

    /***
     * 信息
     */
    onMessagePressed:function () {
        cc.vv.audioMgr.playButtonSound();
        let message = this.node.getChildByName('message');
        if (message) {
            message.active = true;
        } else {
            cc.utils.loadPrefabNode('tips_hall/message', function (message) {
                this.node.addChild(message, 99, 'message');
            }.bind(this));
        }
    },

    /***
     * 活动
     */
    onActivityPressed:function () {
        cc.vv.audioMgr.playButtonSound();
        let activity = this.node.getChildByName('activity');
        if (activity) {
            activity.active = true;
            activity.getComponent('Activity').open();
        } else {
            cc.utils.loadPrefabNode('tips_hall/activity', function (activity) {
                this.node.addChild(activity, 99, 'activity');
                activity.getComponent('Activity').open();
            }.bind(this));
        }
    },

    /***
     * 玩法
     */
    onPlayrulePressed:function () {
        cc.vv.audioMgr.playButtonSound();
        let playrule = this.node.getChildByName('playrule');
        if (playrule) {
            playrule.active = true;
        } else {
            cc.utils.loadPrefabNode('tips_hall/playrule', function (playrule) {
                this.node.addChild(playrule, 99, 'playrule');
            }.bind(this));
        }
    },

    /***
     * 创建亲友圈
     */
    onCreateClubPressed:function() {
        cc.vv.audioMgr.playButtonSound();
        let creatClub = this.node.getChildByName('creatClub');
        if (creatClub) {
            creatClub.active = true;
            creatClub.getComponent('CreatClub').open(function () {
                this.checkUserClub();
            }.bind(this));
        } else {
            cc.utils.loadPrefabNode('tips_hall/creatClub', function (creatClub) {
                this.node.addChild(creatClub, 1, 'creatClub');
                creatClub.getComponent('CreatClub').open(function () {
                    this.checkUserClub();
                }.bind(this));
            }.bind(this));
        }
    },

    /***
     * 绑定邀请码
     */
    onBindBtnPressed (event, data) {
        cc.vv.audioMgr.playButtonSound();
        if (!!data) cc.sys.localStorage.setItem('clubFilt_'+cc.dm.user.uid, data);
        if (!!cc.dm.user.cid) {
            cc.utils.openLoading('正在进入亲友群...');
            cc.connect.checkReconnectInfo(true);
        } else {
            cc.utils.openInputInviteCode(function () {
                cc.utils.openLoading('正在进入亲友群...');
                cc.connect.checkReconnectInfo();
            }.bind(this));
        }
    },

    onDestroy() {
        cc.sceneSrc = null;
        console.log('释放大厅场景');
    },

    /***
     * 商城
     */
    onOpenStorePressed:function (){
        cc.vv.audioMgr.playButtonSound();
        cc.utils.openTips(
            "打开客服?",
            function () {
                cc.utils.openKefu();
            },
            function () { }
        );
        
        // cc.utils.showRecharge(function () {
        //     this.setScoreStr();
        // }.bind(this));
    },
});
