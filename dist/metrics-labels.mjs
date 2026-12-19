export const pages={discover:'品牌首页',home:'今日计划',workout:'我的训练',food:'饮食搭配',health:'身体趋势',coach:'AI 教练',plan:'产品方案',privacy:'隐私说明'}
export const actions={hero:'首屏入口',method:'产品使用方式',program1:'力量训练方案',program2:'运动习惯方案',program3:'体能训练方案',intelligence:'AI 教练展示',progress:'身体趋势展示',closing:'页尾行动按钮',faq:'常见问题',account:'账户入口',submit:'表单提交按钮',button:'其他按钮',link:'其他链接',...Object.fromEntries(Object.entries(pages).map(([k,v])=>['nav_'+k,'前往'+v]))}

// Only the explicit, bounded event set below is accepted from new clients.
// Older action/page labels above remain available for historic reports.
export const events={
 landing:'进入网站',plan_created:'生成计划',workout_started:'开始跟练',workout_finished:'完成跟练',
 share_created:'生成分享内容',signup:'新账户注册',plus_interest:'订阅意向',
 helpful:'反馈 · 有帮助',too_hard:'反馈 · 难度高',confusing:'反馈 · 不清楚'
};
