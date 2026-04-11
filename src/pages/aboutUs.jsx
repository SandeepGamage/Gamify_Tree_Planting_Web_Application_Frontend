import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import heroForest from '../assets/hero-forest.jpg';

const historyImage =
	'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1400&q=80';

const AboutUsPage = () => {
	return (
		<div className="min-h-screen bg-[#f7f7f7] text-[#1a1a1a]">
			<Navbar />

			<main className="w-full px-4 pb-12 pt-28 sm:px-6 lg:px-8">
				<section className="overflow-hidden bg-white shadow-sm">
					<div className="grid grid-cols-1 md:grid-cols-5">
						<div className="p-4 md:col-span-2 md:p-6">
							<img
								src={historyImage}
								alt="EverGreen team and community"
								className="h-full min-h-[260px] w-full object-cover"
							/>
						</div>

						<div className="p-6 md:col-span-3 md:p-8">
							<h1 className="text-2xl font-extrabold uppercase tracking-tight text-[#111111] sm:text-3xl">
								History Of The Brand
							</h1>
							<p className="mt-4 text-sm leading-6 text-[#444444]">
								EverGreen began as a campus project led by students who believed environmental
								change should feel practical, local, and measurable. What started as a small
								initiative for tree planting and awareness campaigns quickly attracted volunteers,
								schools, and neighborhood groups. As participation grew, we transformed the
								concept into a digital platform where users could discover missions, document
								progress, and collaborate with others working toward the same restoration goals.
							</p>
							<p className="mt-3 text-sm leading-6 text-[#444444]">
								Today, EverGreen connects everyday actions to long-term impact by blending
								community missions, transparent tracking, and shared storytelling. From urban
								greening activities to larger restoration partnerships, our purpose remains the
								same: make it easier for people to contribute to a healthier planet and see how
								their individual efforts become part of a much bigger environmental movement.
							</p>
						</div>
					</div>
				</section>

				<section className="bg-white px-6 py-12 text-center md:px-16">
					<h2 className="text-xl font-extrabold uppercase tracking-tight text-[#111111] sm:text-2xl">
						Our Promise
					</h2>
					<p className="mx-auto mt-4 max-w-4xl text-sm leading-7 text-[#444444]">
						We promise to keep every step of your journey with EverGreen transparent, meaningful, and
						rooted in real-world impact. That means building missions that are easy to join, clearly
						measured, and connected to outcomes communities can actually see over time. We are committed
						to making participation inclusive for students, professionals, families, and local groups,
						while continuously improving how progress is tracked and shared. Beyond planting trees, our
						promise is to help people build lasting environmental habits, collaborate with purpose, and
						feel proud that their daily actions contribute to healthier ecosystems and stronger,
						more resilient communities for future generations.
					</p>
				</section>

				<section className="overflow-hidden bg-white">
					<img
						src={heroForest}
						alt="A calm forest landscape"
						className="h-[260px] w-full object-cover sm:h-[320px]"
					/>
				</section>
			</main>

			<Footer />
		</div>
	);
};

export default AboutUsPage;
