#include "lvgl.h"
#include "src/drivers/sdl/lv_sdl_window.h"
#include "src/drivers/sdl/lv_sdl_mouse.h"
#include <SDL.h>
#include "motion.hpp"
#include <cstdio>
#include <cstring>
#include <string>
#include <cassert>
using pinepal::Spring;
namespace {
constexpr unsigned bg=0x101b19, panel=0x20312b, ink=0xeee8cf, accent=0xd8ae60;
lv_obj_t *root,*drawer,*status,*clock_label,*action_label,*eyes[2],*body,*progress;
Spring sheet{466,0,466}, eye{0,0,0};
bool focusing=false, dragging=false, completed=false; double focus_start=0,drag_y=0,drag_time=0;
double elapsed=0; int duration=25*60;
lv_obj_t* box(lv_obj_t* parent,int x,int y,int w,int h,unsigned color,int radius=0){
 auto o=lv_obj_create(parent);lv_obj_remove_style_all(o);lv_obj_set_pos(o,x,y);lv_obj_set_size(o,w,h);
 lv_obj_set_style_bg_color(o,lv_color_hex(color),0);lv_obj_set_style_bg_opa(o,255,0);lv_obj_set_style_radius(o,radius,0);return o;
}
lv_obj_t* text(lv_obj_t* parent,const char* value,int x,int y,int w,const lv_font_t* font=&lv_font_montserrat_14){
 auto o=lv_label_create(parent);lv_label_set_text(o,value);lv_obj_set_pos(o,x,y);lv_obj_set_width(o,w);
 lv_obj_set_style_text_align(o,LV_TEXT_ALIGN_CENTER,0);lv_obj_set_style_text_color(o,lv_color_hex(ink),0);lv_obj_set_style_text_font(o,font,0);return o;
}
void focus(lv_event_t*){
 focusing=!focusing; completed=false; focus_start=elapsed;
 lv_label_set_text(status,focusing?"FOCUSING / LOCAL TIMER":"AT HOME / LOCAL");
 lv_label_set_text(action_label,focusing?"End focus":"Start 25 min");
 sheet.retarget(466);
}
void gesture(lv_event_t* e){
 auto code=lv_event_get_code(e);lv_point_t p{};auto indev=lv_indev_active();if(!indev)return;lv_indev_get_point(indev,&p);
 if(code==LV_EVENT_PRESSED){dragging=true;drag_y=p.y;drag_time=elapsed;sheet.velocity=0;}
 if(code==LV_EVENT_PRESSING&&dragging){double dt=elapsed-drag_time;if(dt>0){sheet.velocity=(p.y-drag_y)/dt;sheet.value=std::clamp(sheet.value+p.y-drag_y,130.,466.);drag_y=p.y;drag_time=elapsed;}}
 if((code==LV_EVENT_RELEASED||code==LV_EVENT_PRESS_LOST)&&dragging){dragging=false;sheet.retarget(sheet.velocity>300?466:sheet.velocity<-300?144:sheet.value<290?144:466);}
}
void setup(){
 auto screen=lv_screen_active();lv_obj_set_style_bg_color(screen,lv_color_hex(0x050807),0);
 root=box(screen,0,0,466,466,bg,233);lv_obj_set_style_clip_corner(root,true,0);
 text(root,"P I N E P A L",100,49,266);text(root,"Small screen. Big personality.",78,74,310);
 progress=lv_arc_create(root);lv_obj_set_size(progress,432,432);lv_obj_center(progress);lv_arc_set_rotation(progress,135);lv_arc_set_bg_angles(progress,0,270);lv_arc_set_value(progress,0);lv_obj_remove_style(progress,nullptr,LV_PART_KNOB);lv_obj_remove_flag(progress,LV_OBJ_FLAG_CLICKABLE);lv_obj_set_style_arc_color(progress,lv_color_hex(0x34483c),LV_PART_MAIN);lv_obj_set_style_arc_color(progress,lv_color_hex(accent),LV_PART_INDICATOR);lv_obj_set_style_arc_width(progress,3,LV_PART_MAIN);lv_obj_set_style_arc_width(progress,3,LV_PART_INDICATOR);
 // Original provisional pixel study: all blocks on a 6-pixel grid.
 box(root,107,274,252,6,0x55634c);box(root,119,280,12,36,0x374539);box(root,335,280,12,36,0x374539);
 box(root,125,208,36,60,0x304c3d);box(root,113,220,60,36,0x304c3d);box(root,137,196,12,24,0x799061);
 box(root,305,238,36,30,0xac7952);box(root,311,232,24,6,0xd2a778);
 body=box(root,191,172,84,96,accent);box(body,0,0,12,12,bg);box(body,72,0,12,12,bg);
 for(int y=18;y<84;y+=18)for(int x=6;x<78;x+=18)box(body,x,y,6,6,0xbe8e4c);
 box(root,209,148,12,30,0x779761);box(root,227,136,12,42,0x8ca96b);box(root,245,148,12,30,0x779761);
 eyes[0]=box(body,18,36,6,12,bg);eyes[1]=box(body,60,36,6,12,bg);box(body,36,60,18,6,bg);
 clock_label=text(root,"25:00",100,320,266,&lv_font_montserrat_32);
 status=text(root,"AT HOME / LOCAL",100,361,266);
 auto open=box(root,148,391,170,44,panel,22);text(open,"Focus studio  +",0,13,170);lv_obj_add_flag(open,LV_OBJ_FLAG_CLICKABLE);lv_obj_add_event_cb(open,[](lv_event_t*){sheet.retarget(144);},LV_EVENT_CLICKED,nullptr);
 drawer=box(root,65,466,336,290,panel,26);lv_obj_add_flag(drawer,LV_OBJ_FLAG_CLICKABLE);lv_obj_add_event_cb(drawer,gesture,LV_EVENT_ALL,nullptr);
 box(drawer,140,12,56,4,0x788374,2);text(drawer,"A little room to focus",20,37,296,&lv_font_montserrat_20);
 text(drawer,"Local timer only\nNo external task connected",28,80,280);
 auto start=box(drawer,56,139,224,52,0x435844,16);action_label=text(start,"Start 25 min",0,17,224);lv_obj_add_flag(start,LV_OBJ_FLAG_CLICKABLE);lv_obj_add_event_cb(start,focus,LV_EVENT_CLICKED,nullptr);
 auto close=box(drawer,100,211,136,40,bg,20);text(close,"Back home",0,12,136);lv_obj_add_flag(close,LV_OBJ_FLAG_CLICKABLE);lv_obj_add_event_cb(close,[](lv_event_t*){sheet.retarget(466);},LV_EVENT_CLICKED,nullptr);
}
void tick(double dt){
 elapsed+=dt;if(!dragging)sheet.step(dt);lv_obj_set_y(drawer,std::lround(sheet.value));
 int remaining=focusing?std::max(0,duration-int(elapsed-focus_start)):(completed?0:duration);
 if(focusing&&remaining==0){focusing=false;completed=true;lv_label_set_text(status,"LOCAL FOCUS COMPLETE");lv_label_set_text(action_label,"Start 25 min");}
 char buf[32];std::snprintf(buf,sizeof buf,"%02d:%02d",remaining/60,remaining%60);lv_label_set_text(clock_label,buf);
 lv_arc_set_value(progress,focusing?100-(remaining*100/duration):0);
 // Character updates at 8 Hz, independent of UI's 60 Hz budget.
 static int pose=-1;int frame=int(elapsed*8);if(frame!=pose){pose=frame;bool blink=frame%37==0;for(auto e:eyes)lv_obj_set_height(e,blink?6:12);lv_obj_set_y(body,172+(focusing?0:(frame%16>7?6:0)));}
}
}
int main(int argc,char**argv){
 bool smoke=argc>1&&std::strcmp(argv[1],"--smoke")==0;
 lv_init();auto disp=lv_sdl_window_create(466,466);lv_sdl_window_set_title(disp,"PinePal | visual study 01");lv_sdl_mouse_create();setup();
 if(smoke){
 // Exercise actual SDL mouse -> LVGL input -> button callback before numerical checks.
 auto pump=[](){for(int i=0;i<4;i++){lv_timer_handler();SDL_Delay(20);}};
 SDL_Event ev{};ev.type=SDL_MOUSEBUTTONDOWN;ev.button.windowID=SDL_GetWindowID(lv_sdl_window_get_window(disp));ev.button.button=SDL_BUTTON_LEFT;ev.button.x=233;ev.button.y=414;SDL_PushEvent(&ev);pump();
 ev.type=SDL_MOUSEBUTTONUP;SDL_PushEvent(&ev);pump();assert(sheet.target==144);
 sheet.retarget(144);for(int i=0;i<120;i++)tick(1./60);assert(std::abs(sheet.value-144)<1);sheet.retarget(466);tick(.03);double v=sheet.velocity;sheet.retarget(144);assert(sheet.velocity==v);duration=2;focus(nullptr);tick(1);assert(focusing);tick(1.1);assert(!focusing);lv_timer_handler();std::puts("SDL/LVGL smoke: drawer, reversal, real timer completion passed");}
 uint64_t last=SDL_GetPerformanceCounter();int frames=0;
 while(!smoke||frames++<10){auto now=SDL_GetPerformanceCounter();tick(double(now-last)/SDL_GetPerformanceFrequency());last=now;lv_timer_handler();SDL_Delay(16);}
 if(smoke){auto renderer=static_cast<SDL_Renderer*>(lv_sdl_window_get_renderer(disp));auto surface=SDL_CreateRGBSurfaceWithFormat(0,466,466,32,SDL_PIXELFORMAT_ARGB8888);if(surface){if(SDL_RenderReadPixels(renderer,nullptr,surface->format->format,surface->pixels,surface->pitch)==0)SDL_SaveBMP(surface,"build/simulator.bmp");SDL_FreeSurface(surface);}}
 lv_sdl_quit();return 0;
}
