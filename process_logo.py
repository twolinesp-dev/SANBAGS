from PIL import Image, ImageOps
import sys

def process_image(input_path, output_path):
    try:
        # Open the image and convert to grayscale
        img = Image.open(input_path).convert('L')
        
        # Invert the image: white background becomes black (0), dark text becomes bright
        # We will use this as an alpha mask.
        mask = ImageOps.invert(img)
        
        # Increase contrast of the mask to ensure crisp text and fully transparent background
        # Pixels below a certain threshold become 0, above become 255
        # The background in the inverted image is near 0.
        mask = mask.point(lambda p: p * 1.5 if p > 50 else 0)

        # Create a new image of the brand-gold color: #C9A84C (201, 168, 76)
        gold_color = (201, 168, 76)
        new_img = Image.new('RGBA', img.size, gold_color)
        
        # Apply the mask to the alpha channel
        new_img.putalpha(mask)
        
        # Save the new transparent logo
        new_img.save(output_path, "PNG")
        print("Logo processed successfully.")
    except Exception as e:
        print(f"Error: {e}")
        sys.exit(1)

if __name__ == "__main__":
    process_image('public/logo.jpg.jpg', 'public/logo.png')
