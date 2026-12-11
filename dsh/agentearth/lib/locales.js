const text = (zh, en) => ({ zh, en })

export const COPY = {
  title: text('AgentEarth 账号', 'AgentEarth account'),
  connect: text('连接 AgentEarth', 'Connect AgentEarth'),
  activation: {
    title: text('连接 AgentEarth 账号', 'Connect your AgentEarth account'),
    body: text('登录后即可在对话中使用 AgentEarth 工具。', 'Sign in to use AgentEarth tools in conversations.'),
  },
  detail: {
    disconnected: text('在浏览器中登录 AgentEarth，无需 API Key。', 'Sign in to AgentEarth in your browser. No API key is needed.'),
    waitingBrowser: text('请在浏览器中完成登录，然后返回此处。', 'Complete sign-in in your browser, then return here.'),
    authorizing: text('正在完成授权。', 'Finishing authorization.'),
    connecting: text('正在连接 AgentEarth。', 'Connecting to AgentEarth.'),
    connected: text('已连接，可在对话中使用 AgentEarth。', 'You can now use AgentEarth in conversations.'),
    rejected: text('授权已失效，请重新连接。', 'Authorization expired. Please reconnect.'),
    scope: text('缺少工具调用权限，请重新授权。', 'Reconnect to grant access to AgentEarth tools.'),
  },
  signOut: {
    title: text('退出 AgentEarth 登录？', 'Sign out of AgentEarth?'),
    body: text('将清除 DSH 保存的授权。再次使用工具时需要重新登录。', 'DSH will remove the saved authorization. Sign in again to use the tools.'),
  },
  notice: {
    connected: text('AgentEarth 已连接', 'AgentEarth connected'),
    signedOut: text('已退出 AgentEarth 登录', 'Signed out of AgentEarth'),
  },
}
