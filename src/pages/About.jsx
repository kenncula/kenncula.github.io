import { useState } from 'react';
import { useTheme } from '../context/ThemeContext';

const About = () => {
  const { dark } = useTheme();
  const [imgId, setImgId] = useState(0);
  const [isTransformed, setIsTransformed] = useState(false);

  const isMobile = () => {
    const userAgent = navigator.userAgent;
    const regex = /Mobi|Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;
    return regex.test(userAgent); 
  }

  const imgSrcs = [
    `ken-pics/pic1.jpg`,
    `ken-pics/pic2.jpg`,
    `ken-pics/pic3.jpg`,
    `ken-pics/pic4.jpg`,
    `ken-pics/pic5.jpg`
  ]

  const heading = dark ? 'text-stone-50' : 'text-stone-950';
  const body = dark ? 'text-stone-200' : 'text-stone-800';
  const link = dark
    ? 'text-stone-200 underline decoration-stone-500 hover:text-white'
    : 'text-stone-800 underline decoration-stone-500 hover:text-stone-950';

  const aboutText = () => {
    return (
    <>
      <div className="flex flex-col items-center justify-center flex-grow mx-4 md:mr-32 md:ml-32">
        <h1 className={`text-4xl md:text-6xl font-bold text-center md:text-left ${heading}`}>
          Hello, I&apos;m Kenn
        </h1>
        <div className={`text-lg md:text-xl text-justify mt-4 md:mt-10 ${body}`}>
          <p className="mt-4 md:mt-0">
            I am passionate about secure, distributed systems that operate
            harmoniously as a symphony.  </p>
          <p className="mt-3">
            In the past few years I have contributed to the development
            of many networked and distributed systems for educational and research purposes.</p>
          <p className="mt-3 ">
            Masters of Engineering in Computer Science Alum from Cornell University.
            Feel free to reach out:{' '}
            <a href="mailto:kenncula@gmail.com" target="_blank" rel="noopener noreferrer" className={link}>
              kenncula@gmail.com
            </a>
          </p>
        </div>
      </div>
    </>
    )
  }

  const picture = () => {
    return (
    <> 
      <img 
      src={imgSrcs[imgId]} 
      alt="personal picture"
      loading="lazy"
      decoding="async"
      className={`md:shrink-1 mt-20 mt-8 md:mt-0 md:mr-20 transition duration-500 ease-in-out object-cover h-64 md:h-96 transform ${isTransformed ? 'scale-x-[1] ' : 'scale-x-[-1]'}`}
      onClick={handlePicClick}/>
    </>
    )
  }

  const handlePicClick = () => {
    setIsTransformed(!isTransformed);
    setTimeout(() => {
      setImgId((imgId+1) % imgSrcs.length);
      setIsTransformed(!isTransformed);
    }, 150); 
  }

  return (
    <div
      id="About"
      className={
        'flex flex-col items-center justify-center min-h-screen transition-colors duration-200 ' +
        (dark ? 'bg-matte-pattern' : 'bg-stone-50')
      }
    >
      <div className="flex flex-row items-center justify-center min-h-screen">
        {isMobile() ? (
          <div className='flex flex-col items-center justify-center'>
            {aboutText()}
            {picture()}
            
          </div>  
        ) : ( 
          <>
            {aboutText()}
            {picture()}
          </>
        )}
      </div>
    </div>
  )
}

export default About