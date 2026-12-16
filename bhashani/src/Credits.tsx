import React from 'react';
import {C, SANS, SERIF} from './theme';
import {At, Ground, Rise, Rule, has} from './ui';
import meta from './photo-meta.json';

const SHORT: Record<string, string> = {portrait: 'Ermoshkin (PD)', uprising69: 'Bangladesh Shilpakala Academy (PD)', agartala: 'Press Information Dept. (PD)', rally54: 'Bangabandhu Foundation (PD)', kagmari: 'Syedsadi387681 (CC BY 4.0)', shrine: 'Abu Yousuf 4048 (CC BY-SA 4.0)', mbstu: 'Mzz Tanmay (CC BY-SA 4.0)', farakka: 'Pinakpani (CC BY-SA 4.0)', padmaraj: 'Salim Sadman Samoy (CC BY-SA 4.0)'};

export const Credits: React.FC<{frames: number}> = ({frames}) => {
  const used = Object.keys(SHORT).filter(has);
  return (
    <>
      <At a={0} b={9.5}>
        <Ground frames={frames} />
        <div style={{position: 'absolute', left: 80, right: 80, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
          <Rise t={0.4}><div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 70, color: C.paper, lineHeight: 1.35}}>স্বাধীনতা মানে শুধু পতাকা নয়</div></Rise>
          <Rise t={1.8}><div style={{margin: '14px 0 18px'}}><Rule w={100} /></div></Rise>
          <Rise t={2.6} style={{fontFamily: SANS, fontSize: 38, lineHeight: 1.6, color: '#dcd5c3'}}>স্বাধীনতা মানে কৃষকের জমি</Rise>
          <Rise t={4.2} style={{fontFamily: SANS, fontSize: 38, lineHeight: 1.6, color: '#dcd5c3'}}>শ্রমিকের মজুরি</Rise>
          <Rise t={5.8} style={{fontFamily: SANS, fontSize: 38, lineHeight: 1.6, color: C.gold}}>আর নদীর পানিতে নিজের হিস্যা</Rise>
        </div>
      </At>
      <At a={9} b={14}>
        <Ground frames={frames} />
        <div style={{position: 'absolute', left: 80, right: 80, top: 70}}>
          <Rise t={9.4}><div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 50, color: C.paper}}>মজলুম জননেতা ভাসানী</div></Rise>
          <Rise t={10.2} style={{fontFamily: SANS, fontSize: 30, color: C.gold, marginTop: 8}}>এমন অজানা ইতিহাস পেতে পেজটি ফলো করুন</Rise>
          <Rise t={11} style={{fontFamily: SANS, fontSize: 24, color: C.dim, marginTop: 18}}>সূত্র: বাসস, ভাসানী বিশ্ববিদ্যালয় (MBSTU), দৈনিক ইনকিলাব</Rise>
        </div>
        <Rise t={11.4} style={{position: 'absolute', left: 80, right: 160, bottom: 48, fontFamily: SANS, fontSize: 17, lineHeight: 1.55, color: C.mute}}>
          <div style={{color: C.dim, fontWeight: 600, marginBottom: 2}}>ছবি — Wikimedia Commons</div>
          {used.map((k) => (meta as any)[k] ? <span key={k} style={{marginRight: 18}}>{SHORT[k]}</span> : null)}
          <div style={{marginTop: 6}}>মানচিত্র: Natural Earth (পাবলিক ডোমেইন) · নদী ও স্থানের অবস্থান প্রতীকী · বিস্তারিত: bhashani/CREDITS.md</div>
        </Rise>
      </At>
    </>
  );
};
