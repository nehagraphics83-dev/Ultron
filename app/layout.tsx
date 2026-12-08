import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ULTRON — Personal AI',
  description: 'Your personal voice AI assistant and creator studio.',
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'ULTRON' },
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#08090d',
  width: 'device-width',
  initialScale: 1,
};

const criticalCss = `
*{box-sizing:border-box}html,body{margin:0;min-height:100%;background:#08090d;color:#f2f3f5;font-family:Arial,sans-serif}button,input,textarea{font:inherit}.app-shell{min-height:100vh;display:grid;grid-template-columns:254px minmax(0,1fr)}.sidebar{height:100vh;display:flex;flex-direction:column;border-right:1px solid #20232d;background:#0a0c11;padding:0 11px}.brand{height:72px;display:flex;align-items:center;gap:10px;color:#e7e8ec;text-decoration:none;padding:0 8px;font-weight:700}.brand small{display:block;color:#8d929e;font-size:8px;margin-top:3px}.brand-mark{width:38px;height:38px;display:grid;place-items:center;border:1px solid #4e2028;border-radius:9px;background:#1b1115;color:#ff7180;font-size:20px}.nav-item{width:100%;height:42px;border:0;border-left:2px solid transparent;background:transparent;color:#9da1ad;display:flex;align-items:center;gap:10px;padding:0 11px;border-radius:5px;text-align:left;cursor:pointer}.nav-item.active{color:#e4e6eb;border-left-color:#fa3c50;background:#171216}.sidebar-label{margin:27px 10px 10px;color:#626774;font-size:9px}.integration-row{height:38px;display:flex;align-items:center;gap:9px;color:#a4a8b3;padding:0 10px;font-size:12px}.integration-button{width:100%;border:0;background:transparent;text-align:left;cursor:pointer}.sidebar-bottom{margin-top:auto;padding:10px 0}.main-panel{height:100vh;display:flex;flex-direction:column;overflow:hidden}.topbar{height:72px;flex:none;display:flex;align-items:center;border-bottom:1px solid #20232d;background:#0b0d12;padding:0 24px}.crumb{font-size:12px;color:#b7bac4}.chat-layout{flex:1;min-height:0;display:flex;flex-direction:column}.chat-scroll{flex:1;min-height:0;overflow-y:auto}.welcome{min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:35px}.welcome h1{font-size:42px;line-height:1.05;margin:4px}.welcome p{color:#9094a1;line-height:1.7}.core-wrap{width:180px;height:150px;position:relative}.core-ring{position:absolute;inset:18px;border:1px solid #36312f;border-radius:50%}.ring-two{inset:28px;border-color:#4a3033}.core{position:absolute;left:50%;top:50%;width:70px;height:70px;transform:translate(-50%,-50%);border:1px solid #8d2635;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle,#a42535,#120d11 64%)}.composer-wrap{width:min(760px,calc(100% - 48px));margin:0 auto 7px}.composer{min-height:76px;border:1px solid #353843;border-radius:8px;background:#151822;padding:10px}.composer textarea{width:100%;height:34px;resize:none;border:0;outline:0;background:transparent;color:#eee}.footer{height:34px;flex:none;border-top:1px solid #20232d;display:flex;align-items:center;justify-content:space-between;padding:0 23px;color:#626875;font-size:9px}.creator-page,.memory-page{flex:1;overflow-y:auto;width:min(900px,calc(100% - 48px));margin:0 auto;padding:52px 0 38px}.creator-heading,.memory-heading{display:flex;align-items:flex-end;justify-content:space-between;margin-top:14px}.creator-search{border:1px solid #252832;background:#0f1117;border-radius:9px;padding:17px;margin-top:26px}.creator-search-row{display:flex;gap:9px}.creator-search input{flex:1;min-width:0;border:1px solid #2a2d38;background:#090a0f;color:#f2f3f5;border-radius:6px;padding:11px}.creator-actions{margin-top:11px}.creator-action{width:100%;display:flex;align-items:center;text-align:left;border:1px solid #30232c;background:#181117;border-radius:8px;padding:14px;color:#ececf0;cursor:pointer}@media(max-width:720px){.app-shell{grid-template-columns:0 1fr}.sidebar{position:fixed;left:-270px;width:254px}.sidebar.sidebar-open{left:0}.main-panel{width:100vw}.welcome h1{font-size:34px}.composer-wrap{width:calc(100% - 32px)}.creator-page,.memory-page{width:calc(100% - 32px)}.creator-heading,.creator-search-row{flex-direction:column}.footer{padding:0 12px}}
`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><head><style dangerouslySetInnerHTML={{ __html: criticalCss }} /></head><body>{children}</body></html>;
}
