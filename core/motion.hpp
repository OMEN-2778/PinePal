#pragma once
#include <algorithm>
#include <cmath>
#include <stdexcept>
namespace pinepal {
// Analytic damped oscillator: timestep independent, no lost elapsed time.
struct Spring {
    double value=0, velocity=0, target=0;
    double mass=1, stiffness=260, damping=30;
    double rest_position=.01, rest_velocity=.01;
    void retarget(double t) { target=t; } // Deliberately retain position and velocity.
    bool resting() const { return std::abs(value-target)<rest_position && std::abs(velocity)<rest_velocity; }
    void step(double dt) {
        if(!std::isfinite(dt)||dt<0||mass<=0||stiffness<=0||damping<0)
            throw std::invalid_argument("invalid spring parameters");
        double y=value-target, a=damping/(2*mass), w2=stiffness/mass, d=a*a-w2;
        if(std::abs(d)<1e-8) {
            double b=velocity+a*y, e=std::exp(-a*dt);
            value=target+(y+b*dt)*e; velocity=(b-a*(y+b*dt))*e;
        } else if(d<0) {
            double w=std::sqrt(-d), b=(velocity+a*y)/w, c=std::cos(w*dt), s=std::sin(w*dt), e=std::exp(-a*dt);
            value=target+e*(y*c+b*s); velocity=e*((-a*y+w*b)*c+(-a*b-w*y)*s);
        } else {
            double r1=-a+std::sqrt(d), r2=-a-std::sqrt(d), c1=(velocity-r2*y)/(r1-r2), c2=y-c1;
            value=target+c1*std::exp(r1*dt)+c2*std::exp(r2*dt);
            velocity=c1*r1*std::exp(r1*dt)+c2*r2*std::exp(r2*dt);
        }
        if(resting()) { value=target; velocity=0; }
    }
};
inline double bezier(double x,double x1,double y1,double x2,double y2) {
    if(x1<0||x1>1||x2<0||x2>1) throw std::invalid_argument("Bezier x controls must be in [0,1]");
    auto b=[](double t,double p,double q){double u=1-t;return 3*u*u*t*p+3*u*t*t*q+t*t*t;};
    x=std::clamp(x,0.,1.); double lo=0,hi=1;
    for(int i=0;i<40;i++){double t=(lo+hi)/2;if(b(t,x1,x2)<x)lo=t;else hi=t;}
    return b((lo+hi)/2,y1,y2);
}
// Safe chord width at a given ordinate, including a touch/text inset.
inline double chord(double y,double radius=233,double inset=20) {
    double r=radius-inset, dy=y-radius; return std::abs(dy)>=r?0:2*std::sqrt(r*r-dy*dy);
}
}
