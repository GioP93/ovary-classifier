# Ovary fertility classifier

A web app that classifies colour photos of dissected mosquito ovaries as **fertile** (Christopher stage V) or **infertile** (stages I–IV), to help measure the sterilising effect of pyriproxyfen (PPF).

It runs the ResNet-50 model from Fowler *et al.* (2021) entirely in the visitor's browser using TensorFlow.js. Images are not uploaded anywhere.

## Credit

Fowler MT, Lees RS, Fagbohoun J, Matowo NS, Ngufor C, Protopopoff N, Spiers A. The Automatic Classification of Pyriproxyfen-Affected Mosquito Ovaries. *Insects* 2021, 12, 1134. https://doi.org/10.3390/insects12121134

Developed at the Department of Vector Biology, Liverpool School of Tropical Medicine. Original code and weights: https://gitlab.com/MTFowler/lstm_ovaryclassify

## What's here

- `index.html`: the app.
- `model/`: the `Res50_model_32` weights from the original repository, converted to a TensorFlow.js graph model (float16). Outputs match the original Keras model on check images.
- `tf.min.js`: TensorFlow.js 4.22.0.

Preprocessing matches the original notebooks: the image is read as BGR, resized to 224×224 (bilinear), with no normalisation. Output class 1 means fertile.

## Limitations

The model scored 94% on the study's test set but much lower on images from a different source. Results should be confirmed by a trained entomologist.
