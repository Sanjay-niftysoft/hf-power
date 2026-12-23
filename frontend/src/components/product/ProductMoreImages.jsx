function ProductMoreImages({ images }) {
  return (
    <div>
      <h2 className="font-heading text-2xl font-bold text-black sm:text-3xl">
        Product Gallery
      </h2>
      <p className="mt-2 text-[15px] text-black sm:text-[17px]">
        Additional views of the Induction Power Supply Unit (IPSU).
      </p>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((img) => (
          <div
            key={img.id}
            className="group aspect-[4/3] overflow-hidden rounded-[12px] border border-[#D4D4D4]/70 bg-[#F3F4F6]"
          >
            <img
              src={img.src}
              alt={img.alt}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default ProductMoreImages;
