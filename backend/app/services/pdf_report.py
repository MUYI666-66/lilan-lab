"""
PDF Quarterly Report Generator.
Uses HTML-to-PDF via browser print, with ReportLab as fallback for server-side PDF.
"""
from datetime import datetime
from pathlib import Path
from typing import Optional
from app.common.logging import get_logger

logger = get_logger(__name__)

REPORT_CSS = """
<style>
  body { font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif; color: #1a1a1a; max-width: 900px; margin: 0 auto; padding: 40px; }
  .header { text-align: center; border-bottom: 3px solid #2563EB; padding-bottom: 20px; margin-bottom: 30px; }
  .header h1 { font-size: 24px; color: #2563EB; margin: 0; }
  .header h2 { font-size: 16px; color: #666; font-weight: normal; margin-top: 8px; }
  .header .confidential { color: #DC2626; font-size: 12px; margin-top: 8px; }
  .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 30px; }
  .kpi-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; text-align: center; }
  .kpi-card .value { font-size: 32px; font-weight: bold; color: #2563EB; }
  .kpi-card .label { font-size: 13px; color: #666; margin-top: 4px; }
  .kpi-card.critical .value { color: #DC2626; }
  .kpi-card.warning .value { color: #D97706; }
  .kpi-card.success .value { color: #059669; }
  .section { margin-bottom: 30px; }
  .section h3 { font-size: 18px; color: #1e293b; border-left: 4px solid #2563EB; padding-left: 12px; margin-bottom: 16px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { background: #f1f5f9; text-align: left; padding: 10px 12px; font-weight: 600; border-bottom: 2px solid #cbd5e1; }
  td { padding: 10px 12px; border-bottom: 1px solid #e2e8f0; }
  tr:hover { background: #f8fafc; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: 600; }
  .badge-red { background: #fecaca; color: #991b1b; }
  .badge-orange { background: #fed7aa; color: #9a3412; }
  .badge-yellow { background: #fef08a; color: #854d0e; }
  .badge-blue { background: #bfdbfe; color: #1e40af; }
  .badge-green { background: #bbf7d0; color: #166534; }
  .footer { text-align: center; color: #94a3b8; font-size: 12px; margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 20px; }
  .flow-diagram { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 20px; }
  .flow-step { display: inline-block; padding: 10px 18px; background: #2563EB; color: white; border-radius: 8px; font-size: 13px; font-weight: 600; margin: 4px; }
  .flow-arrow { display: inline-block; color: #94a3b8; font-size: 20px; margin: 0 4px; }
  .signature-block { margin-top: 40px; }
  .signature-line { display: inline-block; width: 200px; border-bottom: 1px solid #64748b; margin: 0 20px; }
</style>
"""

TIER_LABELS = {"red": "红色预警", "orange": "橙色预警", "yellow": "黄色预警", "blue": "蓝色预警"}
TIER_BADGES = {"red": "badge-red", "orange": "badge-orange", "yellow": "badge-yellow", "blue": "badge-blue"}
SEVERITY_LABELS = {"critical": "严重", "high": "高", "medium": "中", "low": "低"}
SEVERITY_BADGES = {"critical": "badge-red", "high": "badge-orange", "medium": "badge-yellow", "low": "badge-blue"}


def generate_html_report(report_data: dict) -> str:
    """Generate an HTML quarterly brand compliance report."""
    stats = report_data.get("province_stats_json", {}) or {}
    channel_stats = report_data.get("channel_stats_json", {}) or {}

    # Province table rows
    province_rows = ""
    for pid, ps in stats.items():
        tier = ps.get("tier", "")
        badge_cls = TIER_BADGES.get(tier, "")
        province_rows += f"""
        <tr>
            <td>{pid}</td>
            <td>{ps.get('total', 0)}</td>
            <td>{ps.get('high', 0)}</td>
            <td>{ps.get('critical', 0)}</td>
            <td>{ps.get('resolved', 0)}/{ps.get('total', 0)}</td>
            <td><span class="badge {badge_cls}">{TIER_LABELS.get(tier, tier)}</span></td>
        </tr>"""

    # Channel table rows
    channel_rows = ""
    for ch, cs in channel_stats.items():
        channel_rows += f"""
        <tr>
            <td>{ch}</td>
            <td>{cs.get('total', 0)}</td>
            <td>{cs.get('high_critical', 0)}</td>
        </tr>"""

    html = f"""<!DOCTYPE html>
<html lang="zh-CN">
<head><meta charset="UTF-8"><title>{report_data.get('title', '季度报告')}</title>{REPORT_CSS}</head>
<body>
<div class="header">
    <h1>品牌视觉监测体系</h1>
    <h2>{report_data.get('title', '季度通报')}</h2>
    <div class="confidential">机密 · 仅限内部使用 · 生成时间: {datetime.now().strftime('%Y-%m-%d %H:%M')}</div>
</div>

<div class="section">
    <h3>一、本期概览</h3>
    <p>{report_data.get('summary', '')}</p>
    <div class="kpi-grid">
        <div class="kpi-card {'critical' if int(report_data.get('total_violations', 0)) > 20 else ''}">
            <div class="value">{report_data.get('total_violations', 0)}</div>
            <div class="label">违规总数</div>
        </div>
        <div class="kpi-card success">
            <div class="value">{report_data.get('resolved_count', 0)}</div>
            <div class="label">已整改</div>
        </div>
        <div class="kpi-card {'warning' if int(report_data.get('pending_count', 0)) > 5 else ''}">
            <div class="value">{report_data.get('pending_count', 0)}</div>
            <div class="label">待整改</div>
        </div>
        <div class="kpi-card success">
            <div class="value">{_calc_rate(report_data)}</div>
            <div class="label">整改完成率</div>
        </div>
    </div>
</div>

<div class="section">
    <h3>二、闭环管理流程</h3>
    <div class="flow-diagram">
        <span class="flow-step">监测</span><span class="flow-arrow">→</span>
        <span class="flow-step">通报</span><span class="flow-arrow">→</span>
        <span class="flow-step">整改</span><span class="flow-arrow">→</span>
        <span class="flow-step">复检</span>
    </div>
</div>

<div class="section">
    <h3>三、各省公司分级预警</h3>
    <table>
        <thead><tr>
            <th>省公司</th><th>违规总数</th><th>高风险</th><th>严重违规</th>
            <th>整改进度</th><th>预警等级</th>
        </tr></thead>
        <tbody>{province_rows}</tbody>
    </table>
</div>

<div class="section">
    <h3>四、渠道分布</h3>
    <table>
        <thead><tr><th>渠道</th><th>违规总数</th><th>高/严重违规</th></tr></thead>
        <tbody>{channel_rows}</tbody>
    </table>
</div>

<div class="section">
    <h3>五、整改要求</h3>
    <ol>
        <li>各省级公司须在通报发布后 <strong>15个工作日</strong> 内完成违规内容整改。</li>
        <li>红色/橙色预警省份须在 <strong>5个工作日</strong> 内提交整改计划。</li>
        <li>整改完成后提交复检申请，总部品牌管理部统一复检验收。</li>
        <li>连续两个季度红色预警的省份，启动品牌管理专项督导。</li>
    </ol>
</div>

<div class="signature-block">
    <p><strong>发布单位：</strong>品牌管理部</p>
    <p><strong>发布日期：</strong>{datetime.now().strftime('%Y年%m月%d日')}</p>
    <br/>
    <span class="signature-line"></span>
    <span style="margin-left:40px;">(部门签章)</span>
</div>

<div class="footer">
    <p>麦克利兰 品牌视觉监测系统 · 自动生成报告 · {report_data.get('quarter', '')}</p>
    <p>本报告由品牌视觉监测体系自动生成，数据来源包括电商平台、社交媒体、线下广告等多渠道监测结果。</p>
</div>
</body></html>"""
    return html


def _calc_rate(report_data: dict) -> str:
    total = int(report_data.get("total_violations", 0))
    resolved = int(report_data.get("resolved_count", 0))
    if total == 0:
        return "100%"
    return f"{round(resolved / total * 100)}%"


def save_html_report(report_data: dict, output_path: Optional[str] = None) -> str:
    """Save report as HTML file. Returns file path."""
    if output_path is None:
        quarter = report_data.get("quarter", "unknown").replace("-", "_")
        output_path = f"data/reports/report_{quarter}.html"

    path = Path(output_path)
    path.parent.mkdir(parents=True, exist_ok=True)
    html = generate_html_report(report_data)
    path.write_text(html, encoding="utf-8")
    logger.info(f"Report saved: {path}")
    return str(path)


def try_generate_pdf(html_path: str, pdf_path: Optional[str] = None) -> Optional[str]:
    """Try to convert HTML to PDF using available tools. Returns PDF path or None."""
    if pdf_path is None:
        pdf_path = str(Path(html_path).with_suffix(".pdf"))

    # Try 1: weasyprint
    try:
        from weasyprint import HTML
        HTML(filename=html_path).write_pdf(pdf_path)
        logger.info(f"PDF generated via weasyprint: {pdf_path}")
        return pdf_path
    except ImportError:
        pass
    except Exception as e:
        logger.warning(f"weasyprint failed: {e}")

    # Try 2: pdfkit (wkhtmltopdf)
    try:
        import pdfkit
        pdfkit.from_file(html_path, pdf_path)
        logger.info(f"PDF generated via pdfkit: {pdf_path}")
        return pdf_path
    except ImportError:
        pass
    except Exception as e:
        logger.warning(f"pdfkit failed: {e}")

    logger.info("No PDF converter available, HTML report saved only")
    return None
