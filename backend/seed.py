#!/usr/bin/env python
"""Seed the database with initial provinces, demo brand, sample violations and rectifications."""
import sys
import random
from datetime import datetime, timedelta
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))

from app.database import init_db, SessionLocal
from app.models.brand import Brand
from app.models.province import Province
from app.models.violation import Violation
from app.models.alert import Alert, Rectification

PROVINCES = [
    ("北京", "BJ", "华北"), ("天津", "TJ", "华北"), ("河北", "HE", "华北"),
    ("山西", "SX", "华北"), ("上海", "SH", "华东"), ("江苏", "JS", "华东"),
    ("浙江", "ZJ", "华东"), ("安徽", "AH", "华东"), ("福建", "FJ", "华东"),
    ("山东", "SD", "华东"), ("广东", "GD", "华南"), ("广西", "GX", "华南"),
    ("海南", "HI", "华南"), ("河南", "HA", "华中"), ("湖北", "HB", "华中"),
    ("湖南", "HN", "华中"), ("四川", "SC", "西南"), ("重庆", "CQ", "西南"),
    ("贵州", "GZ", "西南"), ("云南", "YN", "西南"), ("陕西", "SN", "西北"),
    ("甘肃", "GS", "西北"), ("辽宁", "LN", "东北"), ("吉林", "JL", "东北"),
    ("黑龙江", "HL", "东北"),
]

CHANNELS = ["ecommerce", "social", "offline", "live", "tv"]
SEVERITIES = ["critical", "high", "medium", "low"]
VIOLATION_TYPES = [
    "logo_impersonation", "logo_distortion", "fake_authorization",
    "ad_law_risk", "offline_deviation",
]
VIOLATION_LABELS = {
    "logo_impersonation": "标识冒用",
    "logo_distortion": "标识变形或错用",
    "fake_authorization": "伪造授权/官方身份",
    "ad_law_risk": "广告法风险表述",
    "offline_deviation": "线下标准执行偏差",
}

SAMPLE_VIOLATIONS = [
    # (province_code, vtype, severity, channel, title, desc)
    # Guangdong — high density (red province)
    ("GD", "logo_impersonation", "critical", "ecommerce",
     "拼多多店铺冒用麦克利兰LOGO", "店铺'麦克利兰正品店'未经授权使用品牌LOGO作为头像，误导消费者"),
    ("GD", "logo_impersonation", "critical", "live",
     "抖音直播间冒用品牌标识", "主播在直播中展示伪造的品牌授权书，使用麦克利兰LOGO"),
    ("GD", "fake_authorization", "critical", "ecommerce",
     "淘宝店伪造品牌授权证书", "店铺页面展示伪造的'麦克利兰官方授权经销商'证书"),
    ("GD", "logo_distortion", "high", "social",
     "小红书笔记LOGO变形使用", "品牌LOGO被拉伸变形用于产品推广笔记"),
    ("GD", "ad_law_risk", "high", "ecommerce",
     "京东商品页使用绝对化用语", "产品描述中使用'全网第一''最好'等广告法禁止用语"),
    ("GD", "ad_law_risk", "high", "live",
     "快手直播虚假宣传", "主播声称'100%有效''绝对不伤肤'等绝对化承诺"),

    # Shanghai — high risk (orange province)
    ("SH", "logo_distortion", "high", "offline",
     "南京路商圈灯箱广告LOGO偏色", "线下灯箱广告中品牌LOGO颜色偏差超出VI规范"),
    ("SH", "fake_authorization", "critical", "social",
     "微信公众号冒充官方账号", "名为'麦克利兰官方旗舰'的公众号未经认证发布产品信息"),
    ("SH", "ad_law_risk", "medium", "social",
     "微博KOL种草未标识广告", "达人发布产品推荐内容缺少'广告'标识"),

    # Jiangsu — medium risk
    ("JS", "offline_deviation", "medium", "offline",
     "苏州专柜陈列不符合VI规范", "线下专柜门头字体未使用品牌指定PingFang SC字体"),
    ("JS", "logo_impersonation", "high", "ecommerce",
     "闲鱼二手平台使用品牌LOGO", "个人卖家在闲置商品中使用品牌LOGO但商品非正品"),
    ("JS", "ad_law_risk", "medium", "tv",
     "江苏卫视购物广告用语不当", "电视购物节目中使用'顶级''极品'描述产品"),

    # Zhejiang — medium risk
    ("ZJ", "logo_distortion", "medium", "ecommerce",
     "天猫旗舰店Banner LOGO比例失调", "促销Banner中品牌LOGO宽高比被压缩至非标准比例"),
    ("ZJ", "ad_law_risk", "low", "social",
     "抖音评论含误导性表述", "品牌官方账号评论区出现'全网最低价'等未核实表述"),

    # Beijing — low risk
    ("BJ", "offline_deviation", "low", "offline",
     "朝阳区体验店VI物料褪色", "户外海报因日晒褪色导致品牌色不标准"),
    ("BJ", "ad_law_risk", "medium", "live",
     "京东直播产品功效夸大", "主播描述产品时使用'万能'等禁用词汇"),

    # Sichuan — medium risk
    ("SC", "logo_impersonation", "high", "social",
     "微信群冒用品牌名义组织团购", "非授权人员在微信群使用品牌LOGO组织团购活动"),
    ("SC", "offline_deviation", "medium", "offline",
     "成都商场快闪店未使用标准VI", "快闪活动物料未按品牌VI手册执行"),

    # Hubei — low risk
    ("HB", "ad_law_risk", "low", "social",
     "小红书笔记含未标识广告", "达人合作笔记未按广告法标注广告标识"),
    ("HB", "offline_deviation", "low", "offline",
     "武汉商超陈列物料信息过时", "产品宣传单页仍使用已弃用的旧版LOGO"),

    # Fujian — medium risk
    ("FJ", "fake_authorization", "critical", "ecommerce",
     "拼多多商家伪造区域代理授权", "商家在详情页挂出伪造的'福建区域总代理'铭牌"),
    ("FJ", "logo_distortion", "medium", "live",
     "抖音本地生活直播LOGO模糊", "直播间使用的品牌LOGO为低分辨率截图"),
]

RECTIFICATION_SAMPLES = [
    # (days_ago, status, action)
    (5, "pending", "立即下架冒用LOGO的商品，提交下架截图"),
    (12, "in_progress", "联系平台删除侵权内容，限期7日内完成整改"),
    (3, "pending", "更正广告用语，删除'全网第一'等绝对化表述"),
    (20, "verified", "已更换标准LOGO，提交现场照片及VI色卡对比"),
    (8, "pending", "向平台申诉账号冒名问题，提供品牌授权资质"),
    (15, "submitted", "已更新线下物料，提交新物料照片及色差值报告"),
    (30, "overdue", "整改超期未完成，需重新督促并升级处罚措施"),
    (7, "in_progress", "修改商品详情页违规描述，删除虚假授权信息"),
    (10, "pending", "提交直播回放截图，确认违规用词已删除"),
    (4, "pending", "更新线下专柜门头字体，按VI手册重新制作"),
    (18, "verified", "已完成商品下架并提交平台处罚截图"),
    (6, "in_progress", "达人删除违规笔记并重新发布含广标识内容"),
]


def seed():
    init_db()
    db = SessionLocal()
    try:
        # ── Step 1: Seed provinces ──
        province_map = {}
        for name, code, region in PROVINCES:
            existing = db.query(Province).filter(Province.code == code).first()
            if existing:
                province_map[code] = existing
            else:
                p = Province(name=name, code=code, region=region)
                db.add(p)
                province_map[code] = p
        db.commit()
        print(f"Provinces: {len(province_map)} ready")

        # ── Step 2: Seed demo brand ──
        brand = db.query(Brand).filter(Brand.name == "lilan").first()
        if not brand:
            brand = Brand(
                name="lilan", name_cn="麦克利兰",
                primary_color="#2563EB", secondary_color="#0F172A",
                font_family="PingFang SC",
            )
            db.add(brand)
            db.commit()
        print(f"Brand: {brand.name_cn} ready")

        # ── Step 3: Seed violations (skip if already seeded) ──
        existing_count = db.query(Violation).count()
        if existing_count > 0:
            print(f"Violations already seeded ({existing_count} records), skipping.")
        else:
            now = datetime.utcnow()
            violation_objects = []
            for i, (pcode, vtype, severity, channel, title, desc) in enumerate(SAMPLE_VIOLATIONS):
                province = province_map[pcode]
                days_ago = random.randint(3, 55)
                # Some violations more recent to trigger recurrence
                if i % 5 == 0:
                    days_ago = random.randint(1, 10)

                v = Violation(
                    result_id=f"manual_seed_{i:03d}",
                    brand_id=brand.brand_id,
                    province_id=province.province_id,
                    violation_type=vtype,
                    title=title,
                    description=desc,
                    severity=severity,
                    channel=channel,
                    platform={"ecommerce": "拼多多/淘宝/京东/闲鱼/天猫",
                              "social": "小红书/微博/微信/抖音",
                              "live": "抖音直播/快手/京东直播",
                              "offline": "线下门店/商圈/专柜",
                              "tv": "电视购物"}[channel],
                    source_url=f"https://example.com/violation/{i:03d}",
                    status=random.choice(["confirmed", "confirmed", "under_review"]),
                    rectification_status=random.choice(
                        ["pending", "pending", "in_progress", "completed", "verified"]
                    ),
                    rectification_deadline=now + timedelta(days=random.randint(5, 30)),
                    reported_at=now - timedelta(days=days_ago),
                    detection_json={
                        "logo_match_score": round(random.uniform(0.55, 0.95), 3),
                        "ocr_confidence": round(random.uniform(0.6, 0.95), 3),
                        "text_risk_score": round(random.uniform(0.3, 0.9), 3),
                        "aigc_score": round(random.uniform(0.1, 0.5), 3),
                    },
                )
                db.add(v)
                violation_objects.append(v)

            db.commit()
            print(f"Violations: {len(violation_objects)} created")

            # ── Step 4: Seed rectifications linked to violations ──
            rect_count = 0
            for v in violation_objects:
                if random.random() < 0.5:  # ~50% violations have rectifications
                    sample = random.choice(RECTIFICATION_SAMPLES)
                    rect = Rectification(
                        violation_id=v.violation_id,
                        action_required=sample[2],
                        deadline=now + timedelta(days=random.randint(3, 30)),
                        assigned_to=v.province_id,
                        status=sample[1],
                        notes=f"针对'{v.title}'的整改措施",
                    )
                    db.add(rect)
                    rect_count += 1

            db.commit()
            print(f"Rectifications: {rect_count} created")

        # ── Step 5: Generate alerts using scoring engine ──
        existing_alerts = db.query(Alert).count()
        if existing_alerts > 0:
            print(f"Alerts already exist ({existing_alerts} records), skipping.")
        else:
            from app.services.alert_service import AlertService
            svc = AlertService(db)
            new_alerts = svc.generate_alerts()
            print(f"Alerts: {len(new_alerts)} generated")
            # Print alert summary
            for a in new_alerts:
                prov = db.query(Province).filter(Province.province_id == a.province_id).first()
                print(f"  [{a.level}] {prov.name if prov else '?'} — {a.title}")

        print("\nSeed complete.")

    finally:
        db.close()


if __name__ == "__main__":
    seed()
