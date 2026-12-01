import fs from 'node:fs';
import path from 'node:path';

const rawKeywords = [
  // A. 核心梯子推荐关键词（001–025）
  { id: '001', kw: '梯子推荐', group: 'A. 核心梯子推荐', intent: '综合推荐检索', prio: 'SSS', type: '主词', url: '/', title: '2027 梯子推荐与网络服务选购指南', pageType: '首页专题' },
  { id: '002', kw: '2027梯子推荐', group: 'A. 核心梯子推荐', intent: '年度核心选购', prio: 'SSS', type: '主词', url: '/', title: '2027 梯子推荐与网络服务选购指南', pageType: '首页专题' },
  { id: '003', kw: '梯子推荐2027', group: 'A. 核心梯子推荐', intent: '年度核心选购', prio: 'SSS', type: '辅助词', url: '/', title: '2027 梯子推荐与网络服务选购指南', pageType: '首页专题' },
  { id: '004', kw: '好用的梯子', group: 'A. 核心梯子推荐', intent: '品质体验诉求', prio: 'SS', type: '辅助词', url: '/recommend/', title: '梯子哪个好？从预算到使用需求的选择方法', pageType: '推荐中心' },
  { id: '005', kw: '好用的梯子推荐', group: 'A. 核心梯子推荐', intent: '品质体验诉求', prio: 'SS', type: '辅助词', url: '/recommend/', title: '梯子哪个好？从预算到使用需求的选择方法', pageType: '推荐中心' },
  { id: '006', kw: '梯子哪个好', group: 'A. 核心梯子推荐', intent: '横向对比意图', prio: 'SSS', type: '主词', url: '/recommend/', title: '梯子哪个好？从预算到使用需求的选择方法', pageType: '推荐中心' },
  { id: '007', kw: '梯子推荐哪个好', group: 'A. 核心梯子推荐', intent: '横向对比意图', prio: 'SS', type: '辅助词', url: '/recommend/', title: '梯子哪个好？从预算到使用需求的选择方法', pageType: '推荐中心' },
  { id: '008', kw: '优质梯子推荐', group: 'A. 核心梯子推荐', intent: '高品质方案', prio: 'SS', type: '辅助词', url: '/ranking/', title: '2027梯子排行榜：年度编辑推荐与比较标准', pageType: '年度榜单' },
  { id: '009', kw: '最新梯子推荐', group: 'A. 核心梯子推荐', intent: '时效性需求', prio: 'SS', type: '辅助词', url: '/', title: '2027 梯子推荐与网络服务选购指南', pageType: '首页专题' },
  { id: '010', kw: '梯子推荐指南', group: 'A. 核心梯子推荐', intent: '全面选购方法', prio: 'SSS', type: '主词', url: '/buying-guide/', title: '2027 梯子消费选购指南大全', pageType: '知识中心' },
  { id: '011', kw: '梯子推荐排行榜', group: 'A. 核心梯子推荐', intent: '榜单排名检索', prio: 'SSS', type: '主词', url: '/ranking/', title: '2027梯子排行榜：年度编辑推荐与比较标准', pageType: '年度榜单' },
  { id: '012', kw: '梯子排行榜', group: 'A. 核心梯子推荐', intent: '榜单排名检索', prio: 'SSS', type: '主词', url: '/ranking/', title: '2027梯子排行榜：年度编辑推荐与比较标准', pageType: '年度榜单' },
  { id: '013', kw: '2027梯子排行榜', group: 'A. 核心梯子推荐', intent: '年度榜单检索', prio: 'SSS', type: '主词', url: '/ranking/', title: '2027梯子排行榜：年度编辑推荐与比较标准', pageType: '年度榜单' },
  { id: '014', kw: '梯子排名', group: 'A. 核心梯子推荐', intent: '客观排名检索', prio: 'SS', type: '辅助词', url: '/ranking/', title: '2027梯子排行榜：年度编辑推荐与比较标准', pageType: '年度榜单' },
  { id: '015', kw: '梯子品牌推荐', group: 'A. 核心梯子推荐', intent: '服务商甄选', prio: 'SS', type: '辅助词', url: '/brands/', title: '2027 梯子品牌大全与全维度资料档案', pageType: '品牌中心' },
  { id: '016', kw: '付费梯子推荐', group: 'A. 核心梯子推荐', intent: '正规商业方案', prio: 'SS', type: '主词', url: '/buying-guide/free-vs-paid/', title: '免费梯子与付费梯子区别：真实运行成本与隐私分析', pageType: '指南长文' },
  { id: '017', kw: '免费梯子推荐', group: 'A. 核心梯子推荐', intent: '零元低成本探寻', prio: 'S', type: '主词', url: '/buying-guide/free-vs-paid/', title: '免费梯子与付费梯子区别：真实运行成本与隐私分析', pageType: '指南长文' },
  { id: '018', kw: '靠谱梯子推荐', group: 'A. 核心梯子推荐', intent: '长期安全防跑路', prio: 'SS', type: '辅助词', url: '/buying-guide/avoid-pitfalls/', title: '梯子购买避坑指南：付款之前必须检查的十项关键指标', pageType: '指南长文' },
  { id: '019', kw: '长期使用梯子推荐', group: 'A. 核心梯子推荐', intent: '长线稳定性', prio: 'SS', type: '主词', url: '/buying-guide/long-term/', title: '长期使用梯子怎么选？续费机制与服务商生命周期', pageType: '指南长文' },
  { id: '020', kw: '新手梯子推荐', group: 'A. 核心梯子推荐', intent: '入门零基础', prio: 'SS', type: '主词', url: '/recommend/beginners/', title: '新手梯子推荐：第一次接触网络代理该如何起步与避坑', pageType: '入门指南' },
  { id: '021', kw: '小众梯子推荐', group: 'A. 核心梯子推荐', intent: '避开拥挤大站', prio: 'S', type: '辅助词', url: '/brands/', title: '2027 梯子品牌大全与全维度资料档案', pageType: '品牌中心' },
  { id: '022', kw: '高端梯子推荐', group: 'A. 核心梯子推荐', intent: '企业专线高要求', prio: 'SS', type: '主词', url: '/recommend/premium/', title: '高端梯子推荐：高价格网络服务是否值得购买', pageType: '高端专线' },
  { id: '023', kw: '入门梯子推荐', group: 'A. 核心梯子推荐', intent: '低门槛尝鲜', prio: 'S', type: '辅助词', url: '/recommend/beginners/', title: '新手梯子推荐：第一次接触网络代理该如何起步与避坑', pageType: '入门指南' },
  { id: '024', kw: '梯子选购指南', group: 'A. 核心梯子推荐', intent: '综合消费指导', prio: 'SSS', type: '主词', url: '/buying-guide/', title: '2027 梯子消费选购指南大全', pageType: '知识中心' },
  { id: '025', kw: '梯子服务比较', group: 'A. 核心梯子推荐', intent: '横向功能比较', prio: 'SS', type: '主词', url: '/tools/brand-comparison/', title: '品牌横向比较系统', pageType: '工具系统' },

  // B. 稳定与高速关键词（026–050）
  { id: '026', kw: '稳定梯子推荐', group: 'B. 稳定与高速', intent: '稳定性刚需', prio: 'SSS', type: '主词', url: '/recommend/stable/', title: '稳定梯子推荐：如何评估连接质量、线路类型与晚高峰稳定性', pageType: '稳定专题' },
  { id: '027', kw: '2027稳定梯子推荐', group: 'B. 稳定与高速', intent: '年度稳定推荐', prio: 'SS', type: '主词', url: '/recommend/stable/', title: '稳定梯子推荐：如何评估连接质量、线路类型与晚高峰稳定性', pageType: '稳定专题' },
  { id: '028', kw: '稳定好用的梯子', group: 'B. 稳定与高速', intent: '体验稳定性', prio: 'SS', type: '辅助词', url: '/recommend/stable/', title: '稳定梯子推荐：如何评估连接质量、线路类型与晚高峰稳定性', pageType: '稳定专题' },
  { id: '029', kw: '高速梯子推荐', group: 'B. 稳定与高速', intent: '大带宽需求', prio: 'SS', type: '主词', url: '/recommend/high-speed/', title: '高速梯子推荐：如何判断速度、带宽限制与低延迟真实表现', pageType: '性能专题' },
  { id: '030', kw: '低延迟梯子推荐', group: 'B. 稳定与高速', intent: '游戏/远程低延迟', prio: 'SS', type: '辅助词', url: '/recommend/high-speed/', title: '高速梯子推荐：如何判断速度、带宽限制与低延迟真实表现', pageType: '性能专题' },
  { id: '031', kw: '梯子稳定性', group: 'B. 稳定与高速', intent: '技术评估原理', prio: 'S', type: '辅助词', url: '/recommend/stable/', title: '稳定梯子推荐：如何评估连接质量、线路类型与晚高峰稳定性', pageType: '稳定专题' },
  { id: '032', kw: '梯子速度比较', group: 'B. 稳定与高速', intent: '多品牌测速对比', prio: 'S', type: '辅助词', url: '/recommend/high-speed/', title: '高速梯子推荐：如何判断速度、带宽限制与低延迟真实表现', pageType: '性能专题' },
  { id: '033', kw: '梯子晚高峰表现', group: 'B. 稳定与高速', intent: '高峰期网络表现', prio: 'SS', type: '主词', url: '/recommend/stable/', title: '稳定梯子推荐：如何评估连接质量、线路类型与晚高峰稳定性', pageType: '稳定专题' },
  { id: '034', kw: '梯子节点质量', group: 'B. 稳定与高速', intent: '节点纯净度/解锁', prio: 'S', type: '辅助词', url: '/brands/', title: '2027 梯子品牌大全与全维度资料档案', pageType: '品牌中心' },
  { id: '035', kw: '梯子线路对比', group: 'B. 稳定与高速', intent: 'BGP/专线对比', prio: 'SS', type: '主词', url: '/recommend/stable/', title: '稳定梯子推荐：如何评估连接质量、线路类型与晚高峰稳定性', pageType: '稳定专题' },
  { id: '036', kw: '梯子稳定性评估', group: 'B. 稳定与高速', intent: '科学评测方法', prio: 'S', type: '辅助词', url: '/ranking/', title: '2027梯子排行榜：年度编辑推荐与比较标准', pageType: '年度榜单' },
  { id: '037', kw: '梯子延迟怎么看', group: 'B. 稳定与高速', intent: '测速读数解读', prio: 'A', type: '辅助词', url: '/recommend/high-speed/', title: '高速梯子推荐：如何判断速度、带宽限制与低延迟真实表现', pageType: '性能专题' },
  { id: '038', kw: '梯子测速', group: 'B. 稳定与高速', intent: '测速工具方法', prio: 'S', type: '辅助词', url: '/recommend/high-speed/', title: '高速梯子推荐：如何判断速度、带宽限制与低延迟真实表现', pageType: '性能专题' },
  { id: '039', kw: '梯子测速方法', group: 'B. 稳定与高速', intent: '测速防忽悠', prio: 'A', type: '辅助词', url: '/recommend/high-speed/', title: '高速梯子推荐：如何判断速度、带宽限制与低延迟真实表现', pageType: '性能专题' },
  { id: '040', kw: '梯子网络速度', group: 'B. 稳定与高速', intent: '速率实测期望', prio: 'A', type: '辅助词', url: '/recommend/high-speed/', title: '高速梯子推荐：如何判断速度、带宽限制与低延迟真实表现', pageType: '性能专题' },
  { id: '041', kw: '梯子带宽', group: 'B. 稳定与高速', intent: '端口带宽大小', prio: 'A', type: '辅助词', url: '/recommend/high-speed/', title: '高速梯子推荐：如何判断速度、带宽限制与低延迟真实表现', pageType: '性能专题' },
  { id: '042', kw: '梯子丢包率', group: 'B. 稳定与高速', intent: '丢包排查', prio: 'A', type: '辅助词', url: '/recommend/stable/', title: '稳定梯子推荐：如何评估连接质量、线路类型与晚高峰稳定性', pageType: '稳定专题' },
  { id: '043', kw: '梯子网络抖动', group: 'B. 稳定与高速', intent: 'Jitter 影响分析', prio: 'A', type: '辅助词', url: '/buying-guide/remote-work/', title: '远程办公网络服务指南：跨境业务、视频会议与加密连接质量', pageType: '指南长文' },
  { id: '044', kw: '专线梯子推荐', group: 'B. 稳定与高速', intent: 'IPLC专线检索', prio: 'SS', type: '主词', url: '/recommend/premium/', title: '高端梯子推荐：高价格网络服务是否值得购买', pageType: '高端专线' },
  { id: '045', kw: 'IEPL梯子', group: 'B. 稳定与高速', intent: '以太网专线', prio: 'S', type: '辅助词', url: '/recommend/premium/', title: '高端梯子推荐：高价格网络服务是否值得购买', pageType: '高端专线' },
  { id: '046', kw: 'IPLC梯子', group: 'B. 稳定与高速', intent: '私有专线技术', prio: 'SS', type: '主词', url: '/recommend/stable/', title: '稳定梯子推荐：如何评估连接质量、线路类型与晚高峰稳定性', pageType: '稳定专题' },
  { id: '047', kw: '中转梯子', group: 'B. 稳定与高速', intent: 'BGP隧道技术', prio: 'S', type: '辅助词', url: '/recommend/stable/', title: '稳定梯子推荐：如何评估连接质量、线路类型与晚高峰稳定性', pageType: '稳定专题' },
  { id: '048', kw: '直连梯子', group: 'B. 稳定与高速', intent: '公网直连利弊', prio: 'A', type: '辅助词', url: '/recommend/budget/', title: '便宜梯子推荐：低预算用户如何避开低价陷阱与跑路风险', pageType: '预算专题' },
  { id: '049', kw: '梯子线路怎么选', group: 'B. 稳定与高速', intent: '线路选购指南', prio: 'SS', type: '主词', url: '/recommend/stable/', title: '稳定梯子推荐：如何评估连接质量、线路类型与晚高峰稳定性', pageType: '稳定专题' },
  { id: '050', kw: '梯子连接质量', group: 'B. 稳定与高速', intent: '综合质量指标', prio: 'A', type: '辅助词', url: '/recommend/stable/', title: '稳定梯子推荐：如何评估连接质量、线路类型与晚高峰稳定性', pageType: '稳定专题' },

  // C. 预算与性价比关键词（051–075）
  { id: '051', kw: '便宜梯子推荐', group: 'C. 预算与性价比', intent: '低预算首选', prio: 'SSS', type: '主词', url: '/recommend/budget/', title: '便宜梯子推荐：低预算用户如何避开低价陷阱与跑路风险', pageType: '预算专题' },
  { id: '052', kw: '2027便宜梯子推荐', group: 'C. 预算与性价比', intent: '年度平价精选', prio: 'SS', type: '主词', url: '/recommend/budget/', title: '便宜梯子推荐：低预算用户如何避开低价陷阱与跑路风险', pageType: '预算专题' },
  { id: '053', kw: '高性价比梯子推荐', group: 'C. 预算与性价比', intent: '性价比检索', prio: 'SSS', type: '主词', url: '/recommend/value/', title: '高性价比梯子推荐：价格、流量及服务价值的同口径客观比较', pageType: '性价比专题' },
  { id: '054', kw: '梯子性价比', group: 'C. 预算与性价比', intent: '价值衡量模型', prio: 'SS', type: '辅助词', url: '/recommend/value/', title: '高性价比梯子推荐：价格、流量及服务价值的同口径客观比较', pageType: '性价比专题' },
  { id: '055', kw: '性价比梯子排行榜', group: 'C. 预算与性价比', intent: '性价比排行', prio: 'SS', type: '辅助词', url: '/recommend/value/', title: '高性价比梯子推荐：价格、流量及服务价值的同口径客观比较', pageType: '性价比专题' },
  { id: '056', kw: '低价梯子推荐', group: 'C. 预算与性价比', intent: '平价低门槛', prio: 'S', type: '辅助词', url: '/recommend/budget/', title: '便宜梯子推荐：低预算用户如何避开低价陷阱与跑路风险', pageType: '预算专题' },
  { id: '057', kw: '10元梯子推荐', group: 'C. 预算与性价比', intent: '10元档位', prio: 'SS', type: '主词', url: '/budget/under-10/', title: '10元以下预算能买到什么样的梯子？低价套餐现状与选购指南', pageType: '预算分级' },
  { id: '058', kw: '20元梯子推荐', group: 'C. 预算与性价比', intent: '20元主流档', prio: 'SS', type: '主词', url: '/budget/10-20/', title: '20元左右预算如何选择梯子套餐？大众主流价格带横向选购', pageType: '预算分级' },
  { id: '059', kw: '30元梯子推荐', group: 'C. 预算与性价比', intent: '30元品质档', prio: 'S', type: '主词', url: '/budget/20-30/', title: '20–30元预算梯子推荐：追求高稳定与充裕流量的品质之选', pageType: '预算分级' },
  { id: '060', kw: '50元梯子推荐', group: 'C. 预算与性价比', intent: '50元大流量/专线', prio: 'S', type: '主词', url: '/budget/30-50/', title: '30–50元预算梯子选购指南：大流量、高并发与跨国协同方案', pageType: '预算分级' },
  { id: '061', kw: '低预算梯子', group: 'C. 预算与性价比', intent: '预算控制方案', prio: 'S', type: '辅助词', url: '/budget/', title: '梯子每月多少钱？2027年不同预算梯子价格区间与消费方案', pageType: '预算中心' },
  { id: '062', kw: '平价梯子推荐', group: 'C. 预算与性价比', intent: '亲民价格', prio: 'S', type: '辅助词', url: '/recommend/budget/', title: '便宜梯子推荐：低预算用户如何避开低价陷阱与跑路风险', pageType: '预算专题' },
  { id: '063', kw: '学生党便宜梯子', group: 'C. 预算与性价比', intent: '学生专项平价', prio: 'SS', type: '主词', url: '/buying-guide/students/', title: '学生党梯子选购指南：如何以超低预算满足学术文献查阅与日常需求', pageType: '指南长文' },
  { id: '064', kw: '梯子每月多少钱', group: 'C. 预算与性价比', intent: '月费开销查询', prio: 'SSS', type: '主词', url: '/budget/', title: '梯子每月多少钱？2027年不同预算梯子价格区间与消费方案', pageType: '预算中心' },
  { id: '065', kw: '梯子价格', group: 'C. 预算与性价比', intent: '价格行情全览', prio: 'SSS', type: '主词', url: '/compare/', title: '梯子套餐价格对比：如何看懂周期费率、重置规则与折月计算', pageType: '价格中心' },
  { id: '066', kw: '梯子价格对比', group: 'C. 预算与性价比', intent: '价格横向比对', prio: 'SS', type: '主词', url: '/compare/', title: '梯子套餐价格对比：如何看懂周期费率、重置规则与折月计算', pageType: '价格中心' },
  { id: '067', kw: '梯子费用', group: 'C. 预算与性价比', intent: '综合支出测算', prio: 'S', type: '辅助词', url: '/budget/', title: '梯子每月多少钱？2027年不同预算梯子价格区间与消费方案', pageType: '预算中心' },
  { id: '068', kw: '梯子收费标准', group: 'C. 预算与性价比', intent: '计费规则认知', prio: 'S', type: '辅助词', url: '/compare/', title: '梯子套餐价格对比：如何看懂周期费率、重置规则与折月计算', pageType: '价格中心' },
  { id: '069', kw: '梯子年费', group: 'C. 预算与性价比', intent: '年付总额考量', prio: 'S', type: '辅助词', url: '/compare/annual/', title: '年付梯子推荐：年付成本、优势与预付风险深度剖析', pageType: '周期专题' },
  { id: '070', kw: '梯子每GB价格', group: 'C. 预算与性价比', intent: '流量单价精算', prio: 'SS', type: '主词', url: '/tools/cost-per-gb/', title: '每 GB 流量成本比较工具', pageType: '工具系统' },
  { id: '071', kw: '梯子流量性价比', group: 'C. 预算与性价比', intent: '单价与稳定性兼顾', prio: 'S', type: '辅助词', url: '/recommend/value/', title: '高性价比梯子推荐：价格、流量及服务价值的同口径客观比较', pageType: '性价比专题' },
  { id: '072', kw: '梯子最低价格', group: 'C. 预算与性价比', intent: '起步价底线', prio: 'S', type: '辅助词', url: '/budget/under-10/', title: '10元以下预算能买到什么样的梯子？低价套餐现状与选购指南', pageType: '预算分级' },
  { id: '073', kw: '梯子购买预算', group: 'C. 预算与性价比', intent: '预算规划', prio: 'S', type: '辅助词', url: '/budget/', title: '梯子每月多少钱？2027年不同预算梯子价格区间与消费方案', pageType: '预算中心' },
  { id: '074', kw: '梯子省钱指南', group: 'C. 预算与性价比', intent: '省钱折扣技巧', prio: 'S', type: '辅助词', url: '/deals/', title: '梯子优惠码大全2027：最新折扣码、适用条件与结算试券验证', pageType: '优惠专区' },
  { id: '075', kw: '梯子套餐性价比', group: 'C. 预算与性价比', intent: '套餐比较', prio: 'SS', type: '辅助词', url: '/recommend/value/', title: '高性价比梯子推荐：价格、流量及服务价值的同口径客观比较', pageType: '性价比专题' },

  // D. 套餐与流量关键词（076–100）
  { id: '076', kw: '梯子套餐', group: 'D. 套餐与流量', intent: '方案总览', prio: 'SSS', type: '主词', url: '/compare/', title: '梯子套餐价格对比：如何看懂周期费率、重置规则与折月计算', pageType: '价格中心' },
  { id: '077', kw: '梯子套餐推荐', group: 'D. 套餐与流量', intent: '优选套餐', prio: 'SS', type: '主词', url: '/compare/', title: '梯子套餐价格对比：如何看懂周期费率、重置规则与折月计算', pageType: '价格中心' },
  { id: '078', kw: '梯子套餐价格', group: 'D. 套餐与流量', intent: '价格明细', prio: 'SS', type: '辅助词', url: '/compare/', title: '梯子套餐价格对比：如何看懂周期费率、重置规则与折月计算', pageType: '价格中心' },
  { id: '079', kw: '梯子套餐对比', group: 'D. 套餐与流量', intent: '套餐深度比较', prio: 'SSS', type: '主词', url: '/compare/', title: '梯子套餐价格对比：如何看懂周期费率、重置规则与折月计算', pageType: '价格中心' },
  { id: '080', kw: '梯子月付', group: 'D. 套餐与流量', intent: '按月付费', prio: 'SS', type: '主词', url: '/compare/monthly/', title: '月付梯子推荐：短期使用与低门槛购买的必要性及甄选清单', pageType: '周期专题' },
  { id: '081', kw: '梯子月付推荐', group: 'D. 套餐与流量', intent: '优质月付甄选', prio: 'SS', type: '主词', url: '/compare/monthly/', title: '月付梯子推荐：短期使用与低门槛购买的必要性及甄选清单', pageType: '周期专题' },
  { id: '082', kw: '梯子年付', group: 'D. 套餐与流量', intent: '按年长周期', prio: 'SS', type: '主词', url: '/compare/annual/', title: '年付梯子推荐：年付成本、优势与预付风险深度剖析', pageType: '周期专题' },
  { id: '083', kw: '梯子年付推荐', group: 'D. 套餐与流量', intent: '年付方案防坑', prio: 'SS', type: '主词', url: '/compare/annual/', title: '年付梯子推荐：年付成本、优势与预付风险深度剖析', pageType: '周期专题' },
  { id: '084', kw: '梯子年付折月', group: 'D. 套餐与流量', intent: '真实折月计算', prio: 'SS', type: '主词', url: '/tools/annual-calculator/', title: '年付折月计算器', pageType: '工具系统' },
  { id: '085', kw: '梯子季付', group: 'D. 套餐与流量', intent: '季度平稳过渡', prio: 'S', type: '辅助词', url: '/compare/', title: '梯子套餐价格对比：如何看懂周期费率、重置规则与折月计算', pageType: '价格中心' },
  { id: '086', kw: '梯子半年付', group: 'D. 套餐与流量', intent: '半年周期选择', prio: 'S', type: '辅助词', url: '/compare/', title: '梯子套餐价格对比：如何看懂周期费率、重置规则与折月计算', pageType: '价格中心' },
  { id: '087', kw: '梯子不限时套餐', group: 'D. 套餐与流量', intent: '流量永不过期', prio: 'SS', type: '主词', url: '/compare/pay-as-you-go/', title: '按量付费梯子：不限时一次性流量套餐适合哪些人群与场景', pageType: '按量专题' },
  { id: '088', kw: '梯子一次性套餐', group: 'D. 套餐与流量', intent: '一次性按量包', prio: 'SS', type: '主词', url: '/compare/pay-as-you-go/', title: '按量付费梯子：不限时一次性流量套餐适合哪些人群与场景', pageType: '按量专题' },
  { id: '089', kw: '大流量梯子推荐', group: 'D. 套餐与流量', intent: '重度流量方案', prio: 'SS', type: '主词', url: '/buying-guide/high-traffic/', title: '大流量梯子推荐：4K超高清视频、远程办公与大文件下载需求比较', pageType: '指南长文' },
  { id: '090', kw: '小流量梯子推荐', group: 'D. 套餐与流量', intent: '轻量极简方案', prio: 'S', type: '辅助词', url: '/budget/under-10/', title: '10元以下预算能买到什么样的梯子？低价套餐现状与选购指南', pageType: '预算分级' },
  { id: '091', kw: '梯子流量计算', group: 'D. 套餐与流量', intent: '用量估算', prio: 'S', type: '主词', url: '/tools/traffic-calculator/', title: '个人流量需求估算工具', pageType: '工具系统' },
  { id: '092', kw: '梯子流量重置', group: 'D. 套餐与流量', intent: '清零规则核对', prio: 'A', type: '辅助词', url: '/compare/traffic/', title: '梯子流量如何比较？每月周期刷新额度与一次性总量的本质差异', pageType: '流量专题' },
  { id: '093', kw: '梯子流量包', group: 'D. 套餐与流量', intent: '流量加油包', prio: 'S', type: '辅助词', url: '/compare/pay-as-you-go/', title: '按量付费梯子：不限时一次性流量套餐适合哪些人群与场景', pageType: '按量专题' },
  { id: '094', kw: '梯子100GB套餐', group: 'D. 套餐与流量', intent: '100G主力档', prio: 'S', type: '辅助词', url: '/compare/traffic/', title: '梯子流量如何比较？每月周期刷新额度与一次性总量的本质差异', pageType: '流量专题' },
  { id: '095', kw: '梯子200GB套餐', group: 'D. 套餐与流量', intent: '200G进阶档', prio: 'S', type: '辅助词', url: '/compare/traffic/', title: '梯子流量如何比较？每月周期刷新额度与一次性总量的本质差异', pageType: '流量专题' },
  { id: '096', kw: '梯子500GB套餐', group: 'D. 套餐与流量', intent: '500G大容量', prio: 'S', type: '辅助词', url: '/buying-guide/high-traffic/', title: '大流量梯子推荐：4K超高清视频、远程办公与大文件下载需求比较', pageType: '指南长文' },
  { id: '097', kw: '梯子1TB套餐', group: 'D. 套餐与流量', intent: '1TB海量级', prio: 'S', type: '辅助词', url: '/buying-guide/high-traffic/', title: '大流量梯子推荐：4K超高清视频、远程办公与大文件下载需求比较', pageType: '指南长文' },
  { id: '098', kw: '梯子按量付费', group: 'D. 套餐与流量', intent: '按量计费模式', prio: 'S', type: '主词', url: '/compare/pay-as-you-go/', title: '按量付费梯子：不限时一次性流量套餐适合哪些人群与场景', pageType: '按量专题' },
  { id: '099', kw: '梯子套餐升级', group: 'D. 套餐与流量', intent: '补差价升级规则', prio: 'A', type: '辅助词', url: '/compare/', title: '梯子套餐价格对比：如何看懂周期费率、重置规则与折月计算', pageType: '价格中心' },
  { id: '100', kw: '梯子套餐怎么选', group: 'D. 套餐与流量', intent: '套餐选择决断', prio: 'SS', type: '主词', url: '/compare/', title: '梯子套餐价格对比：如何看懂周期费率、重置规则与折月计算', pageType: '价格中心' },

  // E. VPN 与机场选购关键词（101–125）
  { id: '101', kw: 'VPN推荐', group: 'E. VPN与机场', intent: 'VPN通用检索', prio: 'SSS', type: '主词', url: '/buying-guide/vpn-selection/', title: '2027 VPN推荐指南：国际商业VPN与网络代理服务如何权衡', pageType: '指南长文' },
  { id: '102', kw: '2027VPN推荐', group: 'E. VPN与机场', intent: '年度VPN推荐', prio: 'SS', type: '主词', url: '/buying-guide/vpn-selection/', title: '2027 VPN推荐指南：国际商业VPN与网络代理服务如何权衡', pageType: '指南长文' },
  { id: '103', kw: '好用的VPN', group: 'E. VPN与机场', intent: '好用VPN检索', prio: 'SS', type: '辅助词', url: '/buying-guide/vpn-selection/', title: '2027 VPN推荐指南：国际商业VPN与网络代理服务如何权衡', pageType: '指南长文' },
  { id: '104', kw: '稳定VPN推荐', group: 'E. VPN与机场', intent: '抗封锁VPN', prio: 'SS', type: '辅助词', url: '/buying-guide/vpn-selection/', title: '2027 VPN推荐指南：国际商业VPN与网络代理服务如何权衡', pageType: '指南长文' },
  { id: '105', kw: '便宜VPN推荐', group: 'E. VPN与机场', intent: '平价VPN', prio: 'S', type: '辅助词', url: '/buying-guide/vpn-selection/', title: '2027 VPN推荐指南：国际商业VPN与网络代理服务如何权衡', pageType: '指南长文' },
  { id: '106', kw: 'VPN性价比', group: 'E. VPN与机场', intent: '商业VPN溢价评估', prio: 'S', type: '辅助词', url: '/buying-guide/vpn-selection/', title: '2027 VPN推荐指南：国际商业VPN与网络代理服务如何权衡', pageType: '指南长文' },
  { id: '107', kw: 'VPN价格比较', group: 'E. VPN与机场', intent: 'VPN费用横比', prio: 'S', type: '辅助词', url: '/buying-guide/vpn-selection/', title: '2027 VPN推荐指南：国际商业VPN与网络代理服务如何权衡', pageType: '指南长文' },
  { id: '108', kw: 'VPN套餐推荐', group: 'E. VPN与机场', intent: 'VPN套餐', prio: 'S', type: '辅助词', url: '/buying-guide/vpn-selection/', title: '2027 VPN推荐指南：国际商业VPN与网络代理服务如何权衡', pageType: '指南长文' },
  { id: '109', kw: 'VPN与梯子区别', group: 'E. VPN与机场', intent: '技术原理辨析', prio: 'SS', type: '主词', url: '/buying-guide/vpn-vs-airport/', title: 'VPN与机场梯子有什么区别？底层协议、网络拓扑与隐私模型对比', pageType: '指南长文' },
  { id: '110', kw: 'VPN与机场区别', group: 'E. VPN与机场', intent: '拓扑与分流辨析', prio: 'SS', type: '主词', url: '/buying-guide/vpn-vs-airport/', title: 'VPN与机场梯子有什么区别？底层协议、网络拓扑与隐私模型对比', pageType: '指南长文' },
  { id: '111', kw: '机场梯子推荐', group: 'E. VPN与机场', intent: '专业机场代理', prio: 'SSS', type: '主词', url: '/brands/', title: '2027 梯子品牌大全与全维度资料档案', pageType: '品牌中心' },
  { id: '112', kw: '梯子机场推荐', group: 'E. VPN与机场', intent: '机场服务商', prio: 'SS', type: '辅助词', url: '/brands/', title: '2027 梯子品牌大全与全维度资料档案', pageType: '品牌中心' },
  { id: '113', kw: '机场VPN推荐', group: 'E. VPN与机场', intent: '混用概念检索', prio: 'S', type: '辅助词', url: '/buying-guide/vpn-vs-airport/', title: 'VPN与机场梯子有什么区别？底层协议、网络拓扑与隐私模型对比', pageType: '指南长文' },
  { id: '114', kw: '机场服务怎么选', group: 'E. VPN与机场', intent: '机场筛选策略', prio: 'SS', type: '主词', url: '/recommend/', title: '梯子哪个好？从预算到使用需求的选择方法', pageType: '推荐中心' },
  { id: '115', kw: '机场套餐选择', group: 'E. VPN与机场', intent: '机场套餐匹配', prio: 'S', type: '辅助词', url: '/compare/', title: '梯子套餐价格对比：如何看懂周期费率、重置规则与折月计算', pageType: '价格中心' },
  { id: '116', kw: '机场与商业VPN比较', group: 'E. VPN与机场', intent: '横向对比分析', prio: 'SS', type: '主词', url: '/buying-guide/vpn-vs-airport/', title: 'VPN与机场梯子有什么区别？底层协议、网络拓扑与隐私模型对比', pageType: '指南长文' },
  { id: '117', kw: 'Clash梯子推荐', group: 'E. VPN与机场', intent: 'Clash通用订阅', prio: 'SS', type: '主词', url: '/buying-guide/clash-compatibility/', title: 'Clash梯子怎么选？客户端兼容性、第三方订阅与官方客户端差异', pageType: '指南长文' },
  { id: '118', kw: 'Clash机场推荐', group: 'E. VPN与机场', intent: 'Clash适用机场', prio: 'SS', type: '主词', url: '/buying-guide/clash-compatibility/', title: 'Clash梯子怎么选？客户端兼容性、第三方订阅与官方客户端差异', pageType: '指南长文' },
  { id: '119', kw: 'VPN客户端选择', group: 'E. VPN与机场', intent: '客户端选型', prio: 'S', type: '辅助词', url: '/buying-guide/clash-compatibility/', title: 'Clash梯子怎么选？客户端兼容性、第三方订阅与官方客户端差异', pageType: '指南长文' },
  { id: '120', kw: '支持订阅的梯子', group: 'E. VPN与机场', intent: '开放订阅机场', prio: 'SS', type: '主词', url: '/buying-guide/clash-compatibility/', title: 'Clash梯子怎么选？客户端兼容性、第三方订阅与官方客户端差异', pageType: '指南长文' },
  { id: '121', kw: '网络代理服务推荐', group: 'E. VPN与机场', intent: '专业术语检索', prio: 'S', type: '辅助词', url: '/', title: '2027 梯子推荐与网络服务选购指南', pageType: '首页专题' },
  { id: '122', kw: '科学上网工具推荐', group: 'E. VPN与机场', intent: '通用需求检索', prio: 'SS', type: '辅助词', url: '/recommend/', title: '梯子哪个好？从预算到使用需求的选择方法', pageType: '推荐中心' },
  { id: '123', kw: '科学上网梯子推荐', group: 'E. VPN与机场', intent: '通用需求检索', prio: 'SS', type: '辅助词', url: '/', title: '2027 梯子推荐与网络服务选购指南', pageType: '首页专题' },
  { id: '124', kw: '魔法梯子推荐', group: 'E. VPN与机场', intent: '别名代称检索', prio: 'S', type: '辅助词', url: '/', title: '2027 梯子推荐与网络服务选购指南', pageType: '首页专题' },
  { id: '125', kw: '网络连接服务选择', group: 'E. VPN与机场', intent: '合规标准表述', prio: 'S', type: '辅助词', url: '/recommend/', title: '梯子哪个好？从预算到使用需求的选择方法', pageType: '推荐中心' },

  // F. 使用场景与人群关键词（126–150）
  { id: '126', kw: '学生党梯子推荐', group: 'F. 场景与人群', intent: '学生人群需求', prio: 'SS', type: '主词', url: '/buying-guide/students/', title: '学生党梯子选购指南：如何以超低预算满足学术文献查阅与日常需求', pageType: '指南长文' },
  { id: '127', kw: '新手使用梯子', group: 'F. 场景与人群', intent: '零基础新手起步', prio: 'SS', type: '主词', url: '/recommend/beginners/', title: '新手梯子推荐：第一次接触网络代理该如何起步与避坑', pageType: '入门指南' },
  { id: '128', kw: '上班族梯子推荐', group: 'F. 场景与人群', intent: '工薪日常办公', prio: 'S', type: '辅助词', url: '/recommend/value/', title: '高性价比梯子推荐：价格、流量及服务价值的同口径客观比较', pageType: '性价比专题' },
  { id: '129', kw: '留学生梯子推荐', group: 'F. 场景与人群', intent: '反向或跨国通信', prio: 'S', type: '辅助词', url: '/buying-guide/remote-work/', title: '远程办公网络服务指南：跨境业务、视频会议与加密连接质量', pageType: '指南长文' },
  { id: '130', kw: '远程办公梯子推荐', group: 'F. 场景与人群', intent: '全职跨国远程', prio: 'SS', type: '主词', url: '/buying-guide/remote-work/', title: '远程办公网络服务指南：跨境业务、视频会议与加密连接质量', pageType: '指南长文' },
  { id: '131', kw: '家庭梯子推荐', group: 'F. 场景与人群', intent: '全家多成员共用', prio: 'S', type: '辅助词', url: '/buying-guide/multiple-devices/', title: '多设备梯子怎么选？家庭、手机电脑多终端并发与公用限制', pageType: '指南长文' },
  { id: '132', kw: '多设备梯子推荐', group: 'F. 场景与人群', intent: '多端同时在线', prio: 'SS', type: '主词', url: '/buying-guide/multiple-devices/', title: '多设备梯子怎么选？家庭、手机电脑多终端并发与公用限制', pageType: '指南长文' },
  { id: '133', kw: '手机梯子推荐', group: 'F. 场景与人群', intent: '移动端使用', prio: 'SS', type: '主词', url: '/buying-guide/device-selection/', title: '手机与电脑梯子：Windows、macOS、Android与iOS选购条件', pageType: '指南长文' },
  { id: '134', kw: '电脑梯子推荐', group: 'F. 场景与人群', intent: 'PC桌面端使用', prio: 'SS', type: '主词', url: '/buying-guide/device-selection/', title: '手机与电脑梯子：Windows、macOS、Android与iOS选购条件', pageType: '指南长文' },
  { id: '135', kw: 'Windows梯子推荐', group: 'F. 场景与人群', intent: 'Win系统客户端', prio: 'S', type: '辅助词', url: '/buying-guide/device-selection/', title: '手机与电脑梯子：Windows、macOS、Android与iOS选购条件', pageType: '指南长文' },
  { id: '136', kw: 'macOS梯子推荐', group: 'F. 场景与人群', intent: '苹果电脑系统', prio: 'S', type: '辅助词', url: '/buying-guide/device-selection/', title: '手机与电脑梯子：Windows、macOS、Android与iOS选购条件', pageType: '指南长文' },
  { id: '137', kw: '安卓梯子推荐', group: 'F. 场景与人群', intent: 'Android客户端', prio: 'S', type: '辅助词', url: '/buying-guide/device-selection/', title: '手机与电脑梯子：Windows、macOS、Android与iOS选购条件', pageType: '指南长文' },
  { id: '138', kw: 'iPhone梯子推荐', group: 'F. 场景与人群', intent: '苹果手机生态', prio: 'SS', type: '辅助词', url: '/buying-guide/device-selection/', title: '手机与电脑梯子：Windows、macOS、Android与iOS选购条件', pageType: '指南长文' },
  { id: '139', kw: 'iOS梯子推荐', group: 'F. 场景与人群', intent: '小火箭/iOS', prio: 'SS', type: '主词', url: '/buying-guide/device-selection/', title: '手机与电脑梯子：Windows、macOS、Android与iOS选购条件', pageType: '指南长文' },
  { id: '140', kw: 'Linux梯子推荐', group: 'F. 场景与人群', intent: '服务器/Linux系统', prio: 'A', type: '辅助词', url: '/buying-guide/device-selection/', title: '手机与电脑梯子：Windows、macOS、Android与iOS选购条件', pageType: '指南长文' },
  { id: '141', kw: '视频梯子推荐', group: 'F. 场景与人群', intent: 'YouTube/Netflix', prio: 'SS', type: '主词', url: '/buying-guide/high-traffic/', title: '大流量梯子推荐：4K超高清视频、远程办公与大文件下载需求比较', pageType: '指南长文' },
  { id: '142', kw: '游戏梯子推荐', group: 'F. 场景与人群', intent: '外服游戏联机低延迟', prio: 'S', type: '辅助词', url: '/recommend/high-speed/', title: '高速梯子推荐：如何判断速度、带宽限制与低延迟真实表现', pageType: '性能专题' },
  { id: '143', kw: 'AI工具梯子推荐', group: 'F. 场景与人群', intent: 'ChatGPT/Claude访问', prio: 'SS', type: '主词', url: '/recommend/stable/', title: '稳定梯子推荐：如何评估连接质量、线路类型与晚高峰稳定性', pageType: '稳定专题' },
  { id: '144', kw: '大文件下载梯子', group: 'F. 场景与人群', intent: '高速下载拉取', prio: 'S', type: '辅助词', url: '/buying-guide/high-traffic/', title: '大流量梯子推荐：4K超高清视频、远程办公与大文件下载需求比较', pageType: '指南长文' },
  { id: '145', kw: '轻度使用梯子', group: 'F. 场景与人群', intent: '低频查阅', prio: 'S', type: '辅助词', url: '/compare/pay-as-you-go/', title: '按量付费梯子：不限时一次性流量套餐适合哪些人群与场景', pageType: '按量专题' },
  { id: '146', kw: '重度使用梯子', group: 'F. 场景与人群', intent: '全天常驻大流量', prio: 'S', type: '辅助词', url: '/buying-guide/high-traffic/', title: '大流量梯子推荐：4K超高清视频、远程办公与大文件下载需求比较', pageType: '指南长文' },
  { id: '147', kw: '日常使用梯子', group: 'F. 场景与人群', intent: '主流日常刷网页', prio: 'S', type: '辅助词', url: '/recommend/value/', title: '高性价比梯子推荐：价格、流量及服务价值的同口径客观比较', pageType: '性价比专题' },
  { id: '148', kw: '长期订阅梯子', group: 'F. 场景与人群', intent: '长线服务商', prio: 'S', type: '辅助词', url: '/buying-guide/long-term/', title: '长期使用梯子怎么选？续费机制与服务商生命周期', pageType: '指南长文' },
  { id: '149', kw: '多人使用梯子', group: 'F. 场景与人群', intent: '合租拼车限制', prio: 'A', type: '辅助词', url: '/buying-guide/multiple-devices/', title: '多设备梯子怎么选？家庭、手机电脑多终端并发与公用限制', pageType: '指南长文' },
  { id: '150', kw: '低流量用户梯子', group: 'F. 场景与人群', intent: '小容量省钱', prio: 'S', type: '辅助词', url: '/budget/under-10/', title: '10元以下预算能买到什么样的梯子？低价套餐现状与选购指南', pageType: '预算分级' },

  // G. 优惠与购买关键词（151–175）
  { id: '151', kw: '梯子购买', group: 'G. 优惠与购买', intent: '购买意图入口', prio: 'SSS', type: '主词', url: '/buying-guide/avoid-pitfalls/', title: '梯子购买避坑指南：付款之前必须检查的十项关键指标', pageType: '指南长文' },
  { id: '152', kw: '梯子怎么买', group: 'G. 优惠与购买', intent: '购买全流程教学', prio: 'SS', type: '主词', url: '/recommend/beginners/', title: '新手梯子推荐：第一次接触网络代理该如何起步与避坑', pageType: '入门指南' },
  { id: '153', kw: '梯子购买推荐', group: 'G. 优惠与购买', intent: '购买决策指导', prio: 'SS', type: '辅助词', url: '/', title: '2027 梯子推荐与网络服务选购指南', pageType: '首页专题' },
  { id: '154', kw: '梯子购买教程', group: 'G. 优惠与购买', intent: '操作步骤指南', prio: 'S', type: '辅助词', url: '/recommend/beginners/', title: '新手梯子推荐：第一次接触网络代理该如何起步与避坑', pageType: '入门指南' },
  { id: '155', kw: '梯子订阅购买', group: 'G. 优惠与购买', intent: '订阅模式结算', prio: 'S', type: '辅助词', url: '/compare/', title: '梯子套餐价格对比：如何看懂周期费率、重置规则与折月计算', pageType: '价格中心' },
  { id: '156', kw: '梯子优惠码', group: 'G. 优惠与购买', intent: '折扣券检索', prio: 'SSS', type: '主词', url: '/deals/', title: '梯子优惠码大全2027：最新折扣码、适用条件与结算试券验证', pageType: '优惠专区' },
  { id: '157', kw: '梯子折扣码', group: 'G. 优惠与购买', intent: '折扣码检索', prio: 'SS', type: '辅助词', url: '/deals/', title: '梯子优惠码大全2027：最新折扣码、适用条件与结算试券验证', pageType: '优惠专区' },
  { id: '158', kw: '梯子优惠券', group: 'G. 优惠与购买', intent: '代金券检索', prio: 'SS', type: '辅助词', url: '/deals/', title: '梯子优惠码大全2027：最新折扣码、适用条件与结算试券验证', pageType: '优惠专区' },
  { id: '159', kw: '梯子优惠活动', group: 'G. 优惠与购买', intent: '促销活动动态', prio: 'S', type: '辅助词', url: '/deals/', title: '梯子优惠码大全2027：最新折扣码、适用条件与结算试券验证', pageType: '优惠专区' },
  { id: '160', kw: '梯子年付优惠', group: 'G. 优惠与购买', intent: '年付大促折扣', prio: 'S', type: '辅助词', url: '/compare/annual/', title: '年付梯子推荐：年付成本、优势与预付风险深度剖析', pageType: '周期专题' },
  { id: '161', kw: '梯子月付优惠', group: 'G. 优惠与购买', intent: '单月折扣优惠', prio: 'S', type: '辅助词', url: '/compare/monthly/', title: '月付梯子推荐：短期使用与低门槛购买的必要性及甄选清单', pageType: '周期专题' },
  { id: '162', kw: '梯子新用户优惠', group: 'G. 优惠与购买', intent: '首单特惠', prio: 'S', type: '辅助词', url: '/deals/', title: '梯子优惠码大全2027：最新折扣码、适用条件与结算试券验证', pageType: '优惠专区' },
  { id: '163', kw: '梯子续费优惠', group: 'G. 优惠与购买', intent: '老用户续费折扣', prio: 'S', type: '辅助词', url: '/deals/', title: '梯子优惠码大全2027：最新折扣码、适用条件与结算试券验证', pageType: '优惠专区' },
  { id: '164', kw: '梯子套餐折扣', group: 'G. 优惠与购买', intent: '套餐降价', prio: 'S', type: '辅助词', url: '/deals/', title: '梯子优惠码大全2027：最新折扣码、适用条件与结算试券验证', pageType: '优惠专区' },
  { id: '165', kw: '梯子优惠信息', group: 'G. 优惠与购买', intent: '促销资讯总览', prio: 'S', type: '辅助词', url: '/deals/', title: '梯子优惠码大全2027：最新折扣码、适用条件与结算试券验证', pageType: '优惠专区' },
  { id: '166', kw: '梯子购买注意事项', group: 'G. 优惠与购买', intent: '安全交易要点', prio: 'SS', type: '主词', url: '/buying-guide/avoid-pitfalls/', title: '梯子购买避坑指南：付款之前必须检查的十项关键指标', pageType: '指南长文' },
  { id: '167', kw: '梯子购买避坑', group: 'G. 优惠与购买', intent: '防骗防跑路', prio: 'SSS', type: '主词', url: '/buying-guide/avoid-pitfalls/', title: '梯子购买避坑指南：付款之前必须检查的十项关键指标', pageType: '指南长文' },
  { id: '168', kw: '梯子购买付款方式', group: 'G. 优惠与购买', intent: '支付通道支持', prio: 'S', type: '辅助词', url: '/buying-guide/avoid-pitfalls/', title: '梯子购买避坑指南：付款之前必须检查的十项关键指标', pageType: '指南长文' },
  { id: '169', kw: '梯子退款政策', group: 'G. 优惠与购买', intent: '售后退款权利', prio: 'SS', type: '主词', url: '/buying-guide/refunds/', title: '梯子退款与售后服务条款详解：消费者权益、纠纷处理与维权建议', pageType: '指南长文' },
  { id: '170', kw: '梯子续费', group: 'G. 优惠与购买', intent: '自动或手动续费', prio: 'S', type: '辅助词', url: '/buying-guide/long-term/', title: '长期使用梯子怎么选？续费机制与服务商生命周期', pageType: '指南长文' },
  { id: '171', kw: '梯子自动续费', group: 'G. 优惠与购买', intent: '取消扣款授权', prio: 'S', type: '辅助词', url: '/buying-guide/avoid-pitfalls/', title: '梯子购买避坑指南：付款之前必须检查的十项关键指标', pageType: '指南长文' },
  { id: '172', kw: '梯子订阅价格', group: 'G. 优惠与购买', intent: '费用行情', prio: 'S', type: '辅助词', url: '/compare/', title: '梯子套餐价格对比：如何看懂周期费率、重置规则与折月计算', pageType: '价格中心' },
  { id: '173', kw: '梯子免费试用', group: 'G. 优惠与购买', intent: '试用体验机制', prio: 'S', type: '辅助词', url: '/buying-guide/free-vs-paid/', title: '免费梯子与付费梯子区别：真实运行成本与隐私分析', pageType: '指南长文' },
  { id: '174', kw: '梯子长期购买建议', group: 'G. 优惠与购买', intent: '长线策略', prio: 'S', type: '辅助词', url: '/buying-guide/long-term/', title: '长期使用梯子怎么选？续费机制与服务商生命周期', pageType: '指南长文' },
  { id: '175', kw: '梯子购买成本', group: 'G. 优惠与购买', intent: '综合支出分析', prio: 'S', type: '辅助词', url: '/budget/', title: '梯子每月多少钱？2027年不同预算梯子价格区间与消费方案', pageType: '预算中心' },

  // H. 品牌、安全与消费决策（176–200）
  { id: '176', kw: '梯子品牌大全', group: 'H. 品牌与安全', intent: '全品牌名录', prio: 'SSS', type: '主词', url: '/brands/', title: '2027 梯子品牌大全与全维度资料档案', pageType: '品牌中心' },
  { id: '177', kw: '梯子品牌比较', group: 'H. 品牌与安全', intent: '横向对比分析', prio: 'SS', type: '主词', url: '/tools/brand-comparison/', title: '品牌横向比较系统', pageType: '工具系统' },
  { id: '178', kw: '梯子品牌评价', group: 'H. 品牌与安全', intent: '口碑真实度', prio: 'SS', type: '辅助词', url: '/brands/', title: '2027 梯子品牌大全与全维度资料档案', pageType: '品牌中心' },
  { id: '179', kw: '梯子品牌口碑', group: 'H. 品牌与安全', intent: '社群反馈与历史', prio: 'S', type: '辅助词', url: '/brands/', title: '2027 梯子品牌大全与全维度资料档案', pageType: '品牌中心' },
  { id: '180', kw: '梯子真实测评', group: 'H. 品牌与安全', intent: '客观评测查证', prio: 'SS', type: '主词', url: '/ranking/', title: '2027梯子排行榜：年度编辑推荐与比较标准', pageType: '年度榜单' },
  { id: '181', kw: '梯子测评推荐', group: 'H. 品牌与安全', intent: '中立测评推荐', prio: 'SS', type: '辅助词', url: '/ranking/', title: '2027梯子排行榜：年度编辑推荐与比较标准', pageType: '年度榜单' },
  { id: '182', kw: '梯子服务商', group: 'H. 品牌与安全', intent: '服务商背景', prio: 'S', type: '辅助词', url: '/brands/', title: '2027 梯子品牌大全与全维度资料档案', pageType: '品牌中心' },
  { id: '183', kw: '梯子品牌资料', group: 'H. 品牌与安全', intent: '详尽档案查证', prio: 'S', type: '辅助词', url: '/brands/', title: '2027 梯子品牌大全与全维度资料档案', pageType: '品牌中心' },
  { id: '184', kw: '梯子安全性', group: 'H. 品牌与安全', intent: '网络安全考量', prio: 'SS', type: '主词', url: '/buying-guide/avoid-pitfalls/', title: '梯子购买避坑指南：付款之前必须检查的十项关键指标', pageType: '指南长文' },
  { id: '185', kw: '梯子隐私保护', group: 'H. 品牌与安全', intent: '日志与加密隐私', prio: 'SS', type: '主词', url: '/buying-guide/vpn-vs-airport/', title: 'VPN与机场梯子有什么区别？底层协议、网络拓扑与隐私模型对比', pageType: '指南长文' },
  { id: '186', kw: '梯子服务条款', group: 'H. 品牌与安全', intent: 'TOS与免责', prio: 'S', type: '辅助词', url: '/buying-guide/refunds/', title: '梯子退款与售后服务条款详解：消费者权益、纠纷处理与维权建议', pageType: '指南长文' },
  { id: '187', kw: '梯子账户安全', group: 'H. 品牌与安全', intent: '防撞库密码保护', prio: 'S', type: '辅助词', url: '/buying-guide/avoid-pitfalls/', title: '梯子购买避坑指南：付款之前必须检查的十项关键指标', pageType: '指南长文' },
  { id: '188', kw: '梯子订阅安全', group: 'H. 品牌与安全', intent: '防泄露防封禁', prio: 'S', type: '辅助词', url: '/buying-guide/clash-compatibility/', title: 'Clash梯子怎么选？客户端兼容性、第三方订阅与官方客户端差异', pageType: '指南长文' },
  { id: '189', kw: '梯子购买风险', group: 'H. 品牌与安全', intent: '资金与服务风险', prio: 'SS', type: '主词', url: '/buying-guide/avoid-pitfalls/', title: '梯子购买避坑指南：付款之前必须检查的十项关键指标', pageType: '指南长文' },
  { id: '190', kw: '梯子跑路风险', group: 'H. 品牌与安全', intent: '跑路预警信号', prio: 'SS', type: '主词', url: '/buying-guide/long-term/', title: '长期使用梯子怎么选？续费机制与服务商生命周期', pageType: '指南长文' },
  { id: '191', kw: '梯子售后服务', group: 'H. 品牌与安全', intent: '工单时效', prio: 'S', type: '辅助词', url: '/buying-guide/refunds/', title: '梯子退款与售后服务条款详解：消费者权益、纠纷处理与维权建议', pageType: '指南长文' },
  { id: '192', kw: '梯子客服', group: 'H. 品牌与安全', intent: '客服渠道', prio: 'S', type: '辅助词', url: '/buying-guide/refunds/', title: '梯子退款与售后服务条款详解：消费者权益、纠纷处理与维权建议', pageType: '指南长文' },
  { id: '193', kw: '梯子推荐避坑指南', group: 'H. 品牌与安全', intent: '系统避坑手册', prio: 'SSS', type: '主词', url: '/buying-guide/avoid-pitfalls/', title: '梯子购买避坑指南：付款之前必须检查的十项关键指标', pageType: '指南长文' },
  { id: '194', kw: '梯子长期稳定性', group: 'H. 品牌与安全', intent: '长线稳定性实测', prio: 'S', type: '辅助词', url: '/recommend/stable/', title: '稳定梯子推荐：如何评估连接质量、线路类型与晚高峰稳定性', pageType: '稳定专题' },
  { id: '195', kw: '梯子套餐计算器', group: 'H. 品牌与安全', intent: '价格算账工具', prio: 'SS', type: '主词', url: '/tools/plan-calculator/', title: '套餐价格计算器', pageType: '工具系统' },
  { id: '196', kw: '梯子流量计算器', group: 'H. 品牌与安全', intent: '流量估算工具', prio: 'SS', type: '主词', url: '/tools/traffic-calculator/', title: '个人流量需求估算工具', pageType: '工具系统' },
  { id: '197', kw: '梯子预算匹配', group: 'H. 品牌与安全', intent: '预算筛选工具', prio: 'SS', type: '主词', url: '/tools/budget-matcher/', title: '梯子预算匹配工具', pageType: '工具系统' },
  { id: '198', kw: '梯子品牌横向比较', group: 'H. 品牌与安全', intent: '横向对比工具', prio: 'SS', type: '主词', url: '/tools/brand-comparison/', title: '品牌横向比较系统', pageType: '工具系统' },
  { id: '199', kw: '梯子选购清单', group: 'H. 品牌与安全', intent: '自检核对清单', prio: 'SS', type: '主词', url: '/tools/buying-checklist/', title: '消费者购买前核对清单', pageType: '工具系统' },
  { id: '200', kw: '2027梯子年度选购指南', group: 'H. 品牌与安全', intent: '年度权威旗舰指南', prio: 'SSS', type: '主词', url: '/', title: '2027 梯子推荐与网络服务选购指南', pageType: '首页专题' }
];

// Add default audit status fields
const enriched = rawKeywords.map((k) => ({
  ...k,
  contentStatus: '正式发布',
  searchVolumeStatus: '候选战略词（未虚构第三方指数）',
  bingIndexStatus: '已配置规范化 URL 待 Bing 抓取'
}));

// 1. Generate JSON
const DATA_DIR = path.resolve('data');
const SRC_DATA_DIR = path.resolve('src/data');
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(SRC_DATA_DIR, { recursive: true });

fs.writeFileSync(path.join(DATA_DIR, 'keyword-map.json'), JSON.stringify(enriched, null, 2), 'utf8');
fs.writeFileSync(path.join(SRC_DATA_DIR, 'keyword-map.json'), JSON.stringify(enriched, null, 2), 'utf8');

// 2. Generate CSV
const SEO_DIR = path.resolve('content/seo');
fs.mkdirSync(SEO_DIR, { recursive: true });

const csvHeader = '编号,关键词,分类,搜索意图,优先级,词型,目标URL,对应文章标题,页面类型,内容状态,搜索量状态,Bing收录状态\n';
const csvRows = enriched.map((k) =>
  `"${k.id}","${k.kw}","${k.group}","${k.intent}","${k.prio}","${k.type}","${k.url}","${k.title}","${k.pageType}","${k.contentStatus}","${k.searchVolumeStatus}","${k.bingIndexStatus}"`
).join('\n');

fs.writeFileSync(path.join(SEO_DIR, 'keyword-map.csv'), csvHeader + csvRows, 'utf8');

// 3. Generate Markdown
let mdContent = `# 梯子推荐 2027 · Bing SEO 200 候选关键词聚类与 URL 映射总表\n\n`;
mdContent += `> **制定原则：**本表包含 8 大核心维度、共 200 个战略候选搜索关键词。禁止虚构第三方搜索量与虚假难度指数。同义搜索意图已聚类合并至对应的主力规范化 URL（Canonical URL），避免站内互相竞争或产生低质空白页面。\n\n`;
mdContent += `| 编号 | 关键词 | 分类 | 搜索意图 | 优先级 | 词型 | 目标 URL | 对应核心文章标题 | 页面类型 | 内容状态 |\n`;
mdContent += `|---|---|---|---|---|---|---|---|---|---|\n`;

for (const k of enriched) {
  mdContent += `| ${k.id} | **${k.kw}** | ${k.group} | ${k.intent} | \`${k.prio}\` | ${k.type} | \`${k.url}\` | ${k.title} | ${k.pageType} | ${k.contentStatus} |\n`;
}

fs.writeFileSync(path.join(SEO_DIR, 'keyword-map.md'), mdContent, 'utf8');

console.log(`Successfully generated 200 keywords in:`);
console.log(`- data/keyword-map.json`);
console.log(`- content/seo/keyword-map.csv`);
console.log(`- content/seo/keyword-map.md`);
