#include "motion.hpp"
#include <cassert>
#include <iostream>
int main(){
    using namespace pinepal;
    for(double damping : {10., 2*std::sqrt(260.), 60.}) {
        Spring a,b;a.damping=b.damping=damping;a.target=b.target=100;
        a.step(.1);for(int i=0;i<10;i++)b.step(.01);
        assert(std::abs(a.value-b.value)<1e-7);assert(std::abs(a.velocity-b.velocity)<1e-7);
        double x=a.value,v=a.velocity;a.retarget(-50);assert(a.value==x&&a.velocity==v);
        for(int i=0;i<1000;i++)a.step(.016);
        assert(a.resting()&&a.value==-50);
    }
    assert(std::abs(bezier(.5,.25,.1,.25,1)-.8024)<.001);
    assert(chord(0)==0&&chord(233)==426);
    Spring s;bool rejected=false;try{s.step(-1);}catch(...){rejected=true;}assert(rejected);
    std::cout<<"motion: timestep equivalence, retarget velocity, damping regimes, Bezier, circular bounds passed\n";
}
